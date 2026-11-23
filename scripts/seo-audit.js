// Technical SEO audit for every URL in the live sitemap.
//
// Checks what a crawler sees: HTTP status, title/meta-description length,
// canonical self-reference, robots directives, h1 count, structured data, and
// internal-link count. Prints only defects by default.
//
// Usage: node scripts/seo-audit.js [--all]

const BASE = 'https://openanthropic.com';
const SHOW_ALL = process.argv.includes('--all');
const CONCURRENCY = 4;

async function fetchWithRetry(url, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OhMyShareSeoMonitor/1.0)' },
        redirect: 'follow',
      });
      clearTimeout(timer);
      return { response, body: await response.text() };
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  }
  throw lastError;
}

const decode = (value) =>
  String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function audit(url, response, html) {
  const issues = [];
  // Structural checks run on the rendered markup only. Inline <script> blocks
  // (i18n JSON, JSON-LD) contain literal "<h1" strings and were being counted
  // as real headings, which produced phantom "3 h1 tags" findings.
  const markup = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template[\s\S]*?<\/template>/gi, ' ');

  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
  const description = decode(
    html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"]*)["']/i)?.[1] || ''
  );
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"]*)["']/i)?.[1] || '';
  const robots = html.match(/<meta[^>]+name=["']robots["'][^>]*content=["']([^"]*)["']/i)?.[1] || '';
  const h1Count = (markup.match(/<h1[\s>]/gi) || []).length;
  const jsonLd = (html.match(/application\/ld\+json/g) || []).length;
  const internalLinks = new Set(
    [...markup.matchAll(/href="(\/[^"#?]*)/g)].map((match) => match[1])
  ).size;
  const words = markup
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1).length;

  // Dense scripts (Chinese, Japanese, Korean) fill a SERP snippet with far
  // fewer characters than Latin text, so they get a tighter band. Testing only
  // Chinese marked Korean pages as Latin and flagged them as short.
  const cjk = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(description);
  const descMin = cjk ? 50 : 110;
  const descMax = cjk ? 85 : 165;
  const titleMax = cjk ? 40 : 62;

  if (response.status !== 200) issues.push(`status ${response.status}`);
  if (!title) issues.push('missing title');
  else if (title.length > titleMax) issues.push(`title ${title.length} chars (>${titleMax} truncates)`);
  if (!description) issues.push('missing meta description');
  else if (description.length < descMin) issues.push(`description short (${description.length} < ${descMin})`);
  else if (description.length > descMax) issues.push(`description ${description.length} chars (>${descMax} truncates)`);
  if (!canonical) issues.push('missing canonical');
  else if (canonical.replace(/\/$/, '') !== url.replace(/\/$/, '') && !canonical.includes('?lang=zh')) {
    issues.push(`canonical points elsewhere: ${canonical}`);
  }
  if (/noindex/i.test(robots)) issues.push('noindex');
  if (h1Count === 0) issues.push('no h1');
  if (h1Count > 1) issues.push(`${h1Count} h1 tags`);
  if (jsonLd === 0) issues.push('no structured data');
  if (internalLinks < 3) issues.push(`only ${internalLinks} internal links`);
  if (words < 90 && !url.endsWith('.md')) issues.push(`thin content (${words} words)`);

  return { url, status: response.status, title, description, canonical, words, internalLinks, jsonLd, issues };
}

async function mapLimit(items, limit, fn) {
  const results = [];
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current], current);
    }
  });
  await Promise.all(workers);
  return results;
}

const sitemapResponse = await fetchWithRetry(`${BASE}/sitemap.xml`);
const urls = [...sitemapResponse.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());

console.log(`\n=== Technical SEO audit — ${urls.length} URLs from sitemap ===\n`);

const rows = await mapLimit(urls, CONCURRENCY, async (url) => {
  try {
    const { response, body } = await fetchWithRetry(url);
    return audit(url, response, body);
  } catch (error) {
    return { url, status: 0, issues: [`fetch failed: ${error.message}`], title: '', description: '', words: 0 };
  }
});

const broken = rows.filter((row) => row.issues.length);
const clean = rows.filter((row) => !row.issues.length);

for (const row of rows) {
  if (!row.issues.length && !SHOW_ALL) continue;
  const path = row.url.replace(BASE, '') || '/';
  console.log(`${row.issues.length ? '✗' : '✓'} ${path}`);
  console.log(`   title(${(row.title || '').length}): ${row.title}`);
  console.log(`   desc(${(row.description || '').length}): ${(row.description || '').slice(0, 110)}`);
  if (row.words) console.log(`   words: ${row.words}, internal links: ${row.internalLinks}, json-ld: ${row.jsonLd}`);
  for (const issue of row.issues) console.log(`   → ${issue}`);
  console.log('');
}

console.log(`Summary: ${clean.length} clean, ${broken.length} with issues, ${urls.length} total.\n`);

const byIssue = new Map();
for (const row of broken) {
  for (const issue of row.issues) {
    const key = issue.replace(/\d+/g, 'N');
    byIssue.set(key, (byIssue.get(key) || 0) + 1);
  }
}
for (const [issue, count] of [...byIssue.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(count).padStart(3)} × ${issue}`);
}
console.log('');
