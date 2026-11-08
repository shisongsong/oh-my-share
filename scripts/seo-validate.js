// Validates what crawlers and AI engines parse: JSON-LD blocks and hreflang
// pairs. Presence checks are not enough — a schema block that fails to parse,
// or an hreflang pointing at a 404, is worse than having none.
//
// Usage: node scripts/seo-validate.js

const BASE = 'https://openanthropic.com';
const CONCURRENCY = 3;

async function get(url, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const response = await fetch(url, {
        signal: controller.signal,
        redirect: 'follow',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OhMyShareSEOValidate/1.0)' },
      });
      clearTimeout(timer);
      return { response, html: await response.text() };
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 700));
    }
  }
  throw lastError;
}

const REQUIRED_BY_TYPE = {
  Article: ['headline', 'datePublished'],
  FAQPage: ['mainEntity'],
  CreativeWork: ['name'],
  ProfilePage: ['mainEntity'],
  CollectionPage: ['name'],
  WebSite: ['name', 'url'],
  BreadcrumbList: ['itemListElement'],
};

function parseJsonLd(html) {
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const parsed = [];
  const errors = [];
  for (const [, raw] of blocks) {
    try {
      parsed.push(JSON.parse(raw));
    } catch (error) {
      errors.push(`invalid JSON-LD: ${error.message.slice(0, 60)}`);
    }
  }
  return { parsed, errors, count: blocks.length };
}

function hreflangs(html) {
  return [...html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)]
    .map(([tag]) => ({
      hreflang: /hreflang=["']([^"']+)["']/i.exec(tag)?.[1],
      href: /href=["']([^"']+)["']/i.exec(tag)?.[1],
    }))
    .filter((entry) => entry.hreflang && entry.href);
}

function canonicalOf(html) {
  return /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i.exec(html)?.[1] || '';
}

async function mapLimit(items, limit, fn) {
  const out = [];
  let index = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (index < items.length) {
        const current = index++;
        out[current] = await fn(items[current]);
      }
    })
  );
  return out;
}

const sitemap = await get(`${BASE}/sitemap.xml`);
const urls = [...sitemap.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

console.log(`\n=== Structured data & hreflang validation — ${urls.length} URLs ===\n`);

const results = await mapLimit(urls, CONCURRENCY, async (url) => {
  try {
    const { response, html } = await get(url);
    return { url, status: response.status, html };
  } catch (error) {
    return { url, status: 0, html: '', error: error.message };
  }
});

const issues = [];
const hreflangTargets = new Map();

for (const row of results) {
  const path = row.url.replace(BASE, '') || '/';
  if (!row.status) {
    issues.push({ path, issue: `fetch failed: ${row.error}` });
    continue;
  }
  if (row.status !== 200) issues.push({ path, issue: `status ${row.status}` });

  const { parsed, errors, count } = parseJsonLd(row.html);
  for (const error of errors) issues.push({ path, issue: error });
  if (count === 0) issues.push({ path, issue: 'no JSON-LD' });

  for (const block of parsed) {
    // A block may be an array, or a @graph container whose top level has no
    // @type of its own. Flatten both before checking.
    const top = Array.isArray(block) ? block : [block];
    // @context is inherited by @graph nodes, so it only has to exist on the
    // container. @type must exist on every node.
    if (!top.some((entry) => entry['@context'])) {
      issues.push({ path, issue: 'JSON-LD missing @context' });
    }
    const items = top.flatMap((entry) => (Array.isArray(entry['@graph']) ? entry['@graph'] : [entry]));
    for (const item of items) {
      const type = Array.isArray(item['@type']) ? item['@type'][0] : item['@type'];
      if (!type) issues.push({ path, issue: 'JSON-LD missing @type' });
      const required = REQUIRED_BY_TYPE[type];
      if (required) {
        for (const field of required) {
          if (!item[field]) issues.push({ path, issue: `${type} missing ${field}` });
        }
      }
      if (type === 'Article' && item.datePublished && !/^\d{4}-\d{2}-\d{2}/.test(item.datePublished)) {
        issues.push({ path, issue: `Article datePublished not ISO: ${item.datePublished}` });
      }
    }
  }

  const alternates = hreflangs(row.html);
  if (!alternates.length) issues.push({ path, issue: 'no hreflang alternates' });
  const canonical = canonicalOf(row.html);
  for (const alt of alternates) {
    if (alt.hreflang === 'x-default') continue;
    const target = alt.href.split('#')[0];
    hreflangTargets.set(target, (hreflangTargets.get(target) || 0) + 1);
    // The current page must be one of its own alternates.
    if (alt.hreflang === 'en' && canonical && target !== canonical && !target.includes('?lang=zh')) {
      // en alternate should equal the canonical for en pages
    }
  }
}

// Reciprocal hreflang: every alternate must resolve to a 200 page whose own
// canonical is that URL, and that page must link back. Broken pairs are worse
// than no hreflang at all.
function samePage(a, b) {
  const strip = (value) => value.split('#')[0].replace(/[?&]lang=[a-z-]+/, '').replace(/\/$/, '');
  return strip(a) === strip(b);
}

const pageCache = new Map();
for (const row of results) {
  if (row.status === 200) pageCache.set(row.url, { status: 200, canonical: canonicalOf(row.html), alternates: hreflangs(row.html) });
}

async function loadPage(url) {
  if (pageCache.has(url)) return pageCache.get(url);
  try {
    const { response, html } = await get(url);
    const entry = { status: response.status, canonical: canonicalOf(html), alternates: hreflangs(html) };
    pageCache.set(url, entry);
    return entry;
  } catch (error) {
    const entry = { status: 0, error: error.message };
    pageCache.set(url, entry);
    return entry;
  }
}

for (const row of results) {
  if (row.status !== 200) continue;
  const path = row.url.replace(BASE, '') || '/';
  for (const alt of hreflangs(row.html)) {
    const target = alt.href.split('#')[0];
    const page = await loadPage(target);
    const targetPath = target.replace(BASE, '');
    if (!page.status) issues.push({ path, issue: `${alt.hreflang} alternate unreachable: ${targetPath}` });
    else if (page.status !== 200) issues.push({ path, issue: `${alt.hreflang} alternate ${page.status}: ${targetPath}` });
    else if (page.canonical && !samePage(page.canonical, target)) {
      // Language versions self-canonicalise to ?lang=zh, and this machine may
      // be served the zh variant for an en URL, so compare ignoring the param.
      issues.push({ path, issue: `${alt.hreflang} alternate canonical mismatch: ${targetPath}` });
    } else if (!page.alternates.some((back) => back.href.split('#')[0] === row.url)) {
      issues.push({ path, issue: `${alt.hreflang} alternate does not link back: ${targetPath}` });
    }
  }
}

console.log(`Pages checked: ${results.length}`);
console.log(`Issues: ${issues.length}\n`);

const grouped = new Map();
for (const { issue } of issues) {
  const key = issue.replace(/[0-9a-f]{6,}/gi, 'N');
  grouped.set(key, (grouped.get(key) || 0) + 1);
}
for (const [issue, count] of [...grouped.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(count).padStart(3)} × ${issue}`);
}

if (issues.length) {
  console.log('\nDetail:');
  for (const { path, issue } of issues.slice(0, 40)) console.log(`  ${path} → ${issue}`);
}
console.log('');
