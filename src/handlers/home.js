import { resolveLang } from '../i18n.js';
import { renderPage } from '../ui/page.js';
import { getDatabase } from '../security.js';
import { getTemplate } from '../templates.js';

// The homepage is the site's most-read and most-crawled page, and it used to
// link to the gallery exactly once - no path to a single work or author. These
// six cards give it links into the newest indexable content.
async function loadRecentWorks(env) {
  const database = getDatabase(env);
  if (!database) return [];
  try {
    const now = Math.floor(Date.now() / 1000);
    const result = await database
      .prepare(
        `SELECT f.id, f.title, f.filename, f.published_at,
                u.id AS owner_id, u.nickname
           FROM files f LEFT JOIN users u ON u.id = f.owner_id
          WHERE f.published_at > 0
            AND f.reported_at IS NULL
            AND f.encrypted = 0
            AND (f.password_hash IS NULL OR f.password_hash = '')
            AND (f.expires_at IS NULL OR f.expires_at = 0 OR f.expires_at > ?)
          ORDER BY f.published_at DESC
          LIMIT 6`
      )
      .bind(now)
      .all();
    return (result.results || []).map((row) => ({
      id: row.id,
      title: row.title || row.filename || row.id,
      ownerId: row.owner_id || null,
      author: row.nickname || '',
    }));
  } catch (error) {
    console.error('Home recent works failed:', error.message);
    return [];
  }
}

export async function handleHome(request, env) {
  const lang = resolveLang(request);
  const recent = await loadRecentWorks(env);
  const template = getTemplate(new URL(request.url).searchParams.get('template'));
  const prefill = template
    ? { id: '', title: template.title[lang] || template.title.en, code: template.html }
    : null;
  const html = renderPage(lang, prefill, { recent });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      Vary: 'Accept-Language, CF-IPCountry',
      Link: `</.well-known/api-catalog>; rel="api-catalog"`,
    },
  });
}