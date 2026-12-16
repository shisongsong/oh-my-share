import { TOOL_LIST } from './tools-content.js';

const TOOL_PATHS = new Set(TOOL_LIST.map((tool) => `/tools/${tool.slug}`));

const BOT_PATTERN = /bot|crawl|spider|slurp|spider|preview|monitor|scan|check|curl|wget|python-requests|axios|node-fetch|headless|lighthouse|pingdom|uptime|feed|validator/i;

// Search-engine crawlers worth counting separately: their hit rate tells us
// whether new pages are being discovered at all (GSC has this, we don't).
const SEARCH_BOTS = [
  // Our own audit/validation scripts. They must never be counted as page
  // views: a single audit run fetches all 34 sitemap URLs several times and
  // inflated 2026-11-08 from ~150 to 911 views.
  ['selfcheck', /ohmyshareseo(monitor|audit|validate)/i],
  ['googlebot', /googlebot/i],
  ['bingbot', /bingbot/i],
  ['gptbot', /gptbot/i],
  ['claudebot', /claudebot|claude-web|claude-searchbot/i],
  ['perplexity', /perplexity/i],
  ['otherbot', BOT_PATTERN],
];

// Pages whose own traffic tells us something about SEO: which landing page or
// guide earns visits. Everything else collapses to /other so the table stays
// small.
const TRACKED_PATHS = new Set([
  '/',
  '/gallery',
  '/html-viewer',
  '/code-share',
  '/codepen-alternative',
  '/ai-html-publish',
  '/chatgpt-html-share',
  '/guides',
  '/demo',
  '/community',
  '/mcp-guide',
  '/corsproxy',
  '/contact',
  '/terms',
  '/privacy',
  '/auth.md',
  '/llms.txt',
  '/llms-full.txt',
  '/robots.txt',
  '/sitemap.xml',
  '/feed.xml',
  '/extension.zip',
  '/report',
  '/abuse',
]);

// Guides are a curated, finite set (/guides/<slug>), so the slug is kept.
// Detail pages (/gallery/<id>, /post/<id>, /view/<id>) are unbounded and are
// bucketed instead.
const DETAIL_PREFIXES = ['/gallery/', '/post/', '/view/', '/remix/'];

// Route families that are not indexable but still show up in crawl logs. They
// were all collapsed into /other (396 crawler hits in one week), so we could
// not tell an API probe from a site upload from an edit-token guess.
const ROUTE_BUCKETS = [
  ['/u/', '/u/_profile'],
  ['/s/', '/s/_site'],
  ['/edit/', '/edit/_token'],
  ['/manage/', '/manage/_token'],
  ['/api/', '/api/_endpoint'],
  ['/avatar/', '/avatar/_image'],
  ['/oauth/', '/oauth/_flow'],
];

export function normalizePath(pathname) {
  if (pathname === '/tools' || TOOL_PATHS.has(pathname)) return pathname;
  if (TRACKED_PATHS.has(pathname)) return pathname;
  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length);
    return slug && slug.length <= 80 ? `/guides/${slug}` : '/guides/_other';
  }
  for (const [prefix, bucket] of ROUTE_BUCKETS) {
    if (pathname.startsWith(prefix)) return bucket;
  }
  for (const prefix of DETAIL_PREFIXES) {
    if (pathname.startsWith(prefix)) return `${prefix}_detail`;
  }
  return '/other';
}

function refererHost(request) {
  const referer = request.headers.get('Referer') || request.headers.get('referrer') || '';
  if (!referer) return '';
  try {
    const host = new URL(referer).host;
    return host === new URL(request.url).host ? '' : host;
  } catch {
    return '';
  }
}

// Same-site navigation arrives with no Referer, so the "Made with Oh My Share"
// badge on shared pages used to be indistinguishable from the owner visiting
// their own site. utm_source is the only signal that separates them.
const UTM_VALUE = /^[a-z0-9_-]{1,32}$/i;

function refererKey(request, url) {
  const utm = url.searchParams.get('utm_source');
  if (utm && UTM_VALUE.test(utm)) return `utm:${utm.toLowerCase()}`;
  return refererHost(request);
}

// Browsers always send Fetch Metadata and Accept-Language on a navigation.
// Scrapers that fake a Chrome User-Agent almost never do, so this separates
// "a person opened a page" from "something fetched a page".
function clientClass(request) {
  const mode = request.headers.get('sec-fetch-mode') || '';
  const lang = request.headers.get('accept-language') || '';
  const chUa = request.headers.get('sec-ch-ua') || '';
  if (mode === 'navigate' && lang) return 'browser';
  if (mode || chUa) return 'browser-partial';
  return 'unknown';
}

export function recordPageView(request, env, response) {
  if (request.method !== 'GET') return null;
  if (!response || response.status !== 200) return null;

  const contentType = response.headers.get('Content-Type') || '';
  if (!contentType.includes('text/html')) return null;

  const userAgent = request.headers.get('User-Agent') || '';
  if (BOT_PATTERN.test(userAgent)) return null;

  const url = new URL(request.url);
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const path = normalizePath(url.pathname);
  const referer = refererKey(request, url);

  if (!env.DB) return null;

  const client = clientClass(request);

  // Both writes ride on the same waitUntil: the caller awaits the returned
  // promise, so a client_mix failure must not swallow the page-view write.
  return Promise.all([
    env.DB.prepare(
      `INSERT INTO site_visits (day, path, referer, client, count) VALUES (?, ?, ?, ?, 1)
       ON CONFLICT(day, path, referer, client) DO UPDATE SET count = count + 1`
    )
      .bind(day, path, referer, client)
      .run()
      .catch(() => null),
    env.DB.prepare(
      `INSERT INTO client_mix (day, client, count) VALUES (?, ?, 1)
       ON CONFLICT(day, client) DO UPDATE SET count = count + 1`
    )
      .bind(day, client)
      .run()
      .catch(() => null),
  ]).then(() => null)
    .catch(() => null);
}

// Counts search/answer-engine crawler hits per path, so we can tell "Google
// never fetched the new guide" apart from "fetched but not indexed".
export function recordBotHit(request, env, response) {
  if (request.method !== 'GET') return null;
  if (!response || response.status !== 200) return null;

  // A crawler hit is only comparable to a page request when it is HTML.
  // Without this filter, favicon/JSON/XML fetches made `otherbot` look like
  // page traffic and inflated the numbers.
  const contentType = response.headers.get('Content-Type') || '';
  if (!contentType.includes('text/html')) return null;

  const userAgent = request.headers.get('User-Agent') || '';
  const match = SEARCH_BOTS.find(([, pattern]) => pattern.test(userAgent));
  if (!match) return null;

  const [bot] = match;
  const url = new URL(request.url);
  const day = new Date().toISOString().slice(0, 10);
  const path = normalizePath(url.pathname);

  if (!env.DB) return null;

  return env.DB.prepare(
    `INSERT INTO bot_hits (day, bot, path, count) VALUES (?, ?, ?, 1)
     ON CONFLICT(day, bot, path) DO UPDATE SET count = count + 1`
  )
    .bind(day, bot, path)
    .run()
    .catch(() => null);
}

// ---------------------------------------------------------------------------
// Traffic quality
//
// "Views" alone cannot answer "how many of these are real people": the site
// used to drop every request that was neither a browser-shaped client nor a
// known search bot, so scripted fetches were invisible rather than counted as
// invalid. classifyTraffic() puts every 200 text/html GET into exactly one
// bucket so the daily report can show valid vs invalid instead of a single
// ambiguous number.
// ---------------------------------------------------------------------------

export const TRAFFIC_KINDS = ['real', 'partial', 'scripted', 'crawler', 'selfcheck'];

const SELF_CHECK = /ohmyshareseo(monitor|audit|validate)/i;

/** Bucket one request. Order matters: our own scripts are not "crawlers". */
export function classifyTraffic(request) {
  const userAgent = request.headers.get('User-Agent') || '';
  if (SELF_CHECK.test(userAgent)) return 'selfcheck';
  if (BOT_PATTERN.test(userAgent)) return 'crawler';
  const client = clientClass(request);
  if (client === 'browser') return 'real';
  if (client === 'browser-partial') return 'partial';
  return 'scripted';
}

/**
 * Count every HTML page request, including the ones recordPageView skips.
 * Errors are swallowed: analytics must never break a page render.
 */
export function recordTrafficFlow(request, env, response) {
  if (request.method !== 'GET') return null;
  if (!response || response.status !== 200) return null;
  const contentType = response.headers.get('Content-Type') || '';
  if (!contentType.includes('text/html')) return null;
  if (!env.DB) return null;

  const day = new Date().toISOString().slice(0, 10);
  const kind = classifyTraffic(request);

  return env.DB.prepare(
    `INSERT INTO traffic_flow (day, kind, count) VALUES (?, ?, 1)
     ON CONFLICT(day, kind) DO UPDATE SET count = count + 1`
  )
    .bind(day, kind)
    .run()
    .catch(() => null);
}
