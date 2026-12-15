import { renderNav, accountActionHtml } from '../ui/theme.js';
import { renderDocument } from '../ui/render-document.js';
import { I18N } from '../i18n.js';
import { listGuides } from './guides.js';

const BASE_URL = 'https://openanthropic.com';

const NF_CSS = `
.nf-hero {
  min-height: calc(100vh - var(--nav-height) - 260px);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--space-8) var(--space-5);
 }
 .nf-code {
  font-size: clamp(64px, 12vw, 104px);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: var(--space-4);
 }
 .nf-text {
  color: var(--color-text-secondary);
  font-size: 16px;
  margin-bottom: var(--space-6);
 }
a.lang-switch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}
`;

export function notFoundPage(lang = 'en', viewer = null) {
  const t = I18N[lang] || I18N.en;
  const altLang = lang === 'zh' ? 'en' : 'zh';
  return renderDocument({
    lang,
    title: `404 - ${t.notFoundTitle} | Oh My Share`,
    robots: 'noindex',
    styles: [NF_CSS],
    nav: renderNav(
      lang,
      '',
      `<a class="lang-switch" id="langBtn" href="?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>
      ${accountActionHtml(t, viewer)}`
    ),
    body: `<main class="nf-hero">
  <div>
    <div class="nf-code">404</div>
    <p class="nf-text">${t.notFoundDesc}</p>
    <a href="/?lang=${lang}" class="btn">${t.backHome}</a>
  </div>
</main>`,
  });
}

export function handleRobotsTxt() {
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /assets/
Disallow: /upload
Disallow: /edit/
Disallow: /manage/
Disallow: /admin
Disallow: /corsproxy?url=

# Agent/LLM index: /llms.txt

# Allow sharing pages to be indexed (traffic sources)
User-agent: Googlebot
Allow: /

# Answer engines & AI crawlers — public pages only (same rules as above)
# Search/answer crawlers: these decide whether we get cited in AI answers.
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Meta-ExternalAgent
Allow: /

User-agent: meta-externalfetcher
Allow: /

User-agent: Amazonbot
Allow: /

User-agent: DuckAssistBot
Allow: /

User-agent: MistralAI-User
Allow: /

User-agent: Bingbot
Allow: /

# Training crawlers
User-agent: GPTBot
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: FacebookBot
Allow: /

User-agent: CCBot
Allow: /

# Agent-readable docs
User-agent: *
Allow: /llms.txt
Allow: /auth.md
Allow: /llms-full.txt

Sitemap: ${BASE_URL}/sitemap.xml

# Oh My Share - Free HTML & Code Sharing Tool
# https://openanthropic.com`;

  return new Response(robotsTxt, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

// Bilingual alternates for a URL: en = bare, zh = ?lang=zh, x-default = en.
// Emitted as <xhtml:link> so search engines tie the two versions together
// instead of guessing from the content alone. auth.md is agent-facing only, so
// it stays monolingual.
function alternateLinks(loc) {
  if (loc.endsWith('/auth.md')) return '';
  const zh = `${loc}${loc.includes('?') ? '&' : '?'}lang=zh`;
  return `
    <xhtml:link rel="alternate" hreflang="en" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="zh" href="${zh}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />`;
}

export async function handleSitemap(env) {
  const urls = [
    { loc: `${BASE_URL}/`, priority: '1.0', changefreq: 'daily' },
    // Gallery (public opt-in showcase)
    { loc: `${BASE_URL}/gallery`, priority: '0.9', changefreq: 'daily' },
    // SEO landing pages
    { loc: `${BASE_URL}/html-viewer`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${BASE_URL}/code-share`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${BASE_URL}/codepen-alternative`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${BASE_URL}/ai-html-publish`, priority: '0.9', changefreq: 'weekly' },
    // /auth.md is an agent-facing markdown doc with no HTML head, so it stays
    // out of the search sitemap (it is still linked from llms.txt and robots).
    { loc: `${BASE_URL}/demo`, priority: '0.7', changefreq: 'weekly' },
    { loc: `${BASE_URL}/community`, priority: '0.8', changefreq: 'daily' },
    { loc: `${BASE_URL}/mcp-guide`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${BASE_URL}/corsproxy`, priority: '0.8', changefreq: 'weekly' },
    // Legal (linked from every page footer)
    { loc: `${BASE_URL}/terms`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${BASE_URL}/privacy`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${BASE_URL}/contact`, priority: '0.4', changefreq: 'monthly' },
    // Long-form guides (how-to / scenario queries)
    { loc: `${BASE_URL}/templates`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${BASE_URL}/tools/markdown-to-html`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/json-formatter`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/base64-encoder`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/unix-timestamp-converter`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/regex-tester`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/hash-generator`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/uuid-generator`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/url-encoder`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/jwt-decoder`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/guides`, priority: '0.7', changefreq: 'monthly' },
    ...listGuides().map((guide) => ({
      loc: `${BASE_URL}/guides/${guide.slug}`,
      priority: '0.7',
      changefreq: 'monthly',
    })),
  ];

  // Add recent published content (up to 100 pages)
  try {
    const db = env.DB;
    const recent = await db
      .prepare(`
        SELECT id, created_at 
        FROM files 
        WHERE encrypted = 0 AND password_hash IS NULL
          AND published_at > 0
          AND reported_at IS NULL
          AND (expires_at IS NULL OR expires_at = 0 OR expires_at > ?)
        ORDER BY created_at DESC 
        LIMIT 100
      `)
      .bind(Math.floor(Date.now() / 1000))
      .all();

    for (const file of recent.results || []) {
      urls.push({
        loc: `${BASE_URL}/gallery/${file.id}`,
        priority: '0.6',
        changefreq: 'weekly',
        lastmod: new Date(file.created_at * 1000).toISOString().split('T')[0],
      });
    }

    // Author hubs: one profile page per account that actually has published
    // work. Indexable but previously unreachable from the sitemap, even though
    // profiles are the pages that interlink an author's whole catalogue.
    const profileOwners = await db
      .prepare(`
        SELECT f.owner_id AS id, MAX(f.published_at) AS last_published
        FROM files f
        WHERE f.owner_id IS NOT NULL
          AND f.published_at > 0
          AND f.reported_at IS NULL
          AND f.encrypted = 0
          AND (f.password_hash IS NULL OR f.password_hash = '')
          AND (f.expires_at IS NULL OR f.expires_at = 0 OR f.expires_at > ?)
        GROUP BY f.owner_id
        ORDER BY last_published DESC
        LIMIT 100
      `)
      .bind(Math.floor(Date.now() / 1000))
      .all();

    for (const owner of profileOwners.results || []) {
      urls.push({
        loc: `${BASE_URL}/u/${owner.id}`,
        priority: '0.5',
        changefreq: 'weekly',
        lastmod: new Date(owner.last_published * 1000).toISOString().split('T')[0],
      });
    }

    const recentPosts = await db
      .prepare(`
        SELECT id, created_at 
        FROM posts 
        ORDER BY created_at DESC 
        LIMIT 100
      `)
      .all();

    for (const post of recentPosts.results || []) {
      urls.push({
        loc: `${BASE_URL}/post/${post.id}`,
        priority: '0.5',
        changefreq: 'weekly',
        lastmod: new Date(post.created_at * 1000).toISOString().split('T')[0],
      });
    }
  } catch (e) {
    console.error('Sitemap DB error:', e);
  }

  // lastmod used to be "today" for every static URL on every request, which
  // teaches crawlers to ignore the field entirely. Emit it only when we know
  // the real change date: gallery/post rows carry their own created_at, static
  // pages simply omit it.
  const urlEntries = urls.map(url => `  <url>
    <loc>${url.loc}</loc>${url.lastmod ? `\n    <lastmod>${url.lastmod}</lastmod>` : ''}
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>${alternateLinks(url.loc)}
  </url>`).join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>`;

  return new Response(sitemap, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
