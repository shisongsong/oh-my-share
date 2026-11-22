// IndexNow submission, shared by the daily cron and the hourly queue drain.
//
// IndexNow is a Bing/Yandex/Naver/Seznam thing: Google ignores it, so it must
// never be on a user's critical path. Both callers treat a failure as a missed
// ping, not an error.
export const INDEXNOW_KEY = 'dab46c9c750b7c083d5723b8ed9653a5';
export const INDEXNOW_HOST = 'openanthropic.com';

export function buildIndexNowPayload(urls) {
  return {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };
}

/**
 * @param {Array<string>} urls
 * @returns {Promise<{ok: boolean, status?: number, error?: string}>}
 */
export async function submitIndexNowUrls(urls) {
  const list = (urls || []).filter((url) => typeof url === 'string' && url.startsWith('https://'));
  if (!list.length) return { ok: true, skipped: true };

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(buildIndexNowPayload(list)),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return { ok: false, status: response.status, error: text.slice(0, 200) };
    }
    return { ok: true, status: response.status };
  } catch (error) {
    return { ok: false, error: String(error?.message || error) };
  }
}

/** Queue one URL for the next drain. Swallows errors: publishing must not fail. */
export async function enqueueIndexNow(env, url) {
  if (!env?.DB || !url) return false;
  try {
    await env.DB.prepare(
      `INSERT OR REPLACE INTO indexnow_queue (url, created_at) VALUES (?, ?)`
    )
      .bind(url, Math.floor(Date.now() / 1000))
      .run();
    return true;
  } catch (error) {
    console.error('[IndexNow] enqueue failed:', error.message);
    return false;
  }
}

/**
 * Submit everything queued, then delete only what was accepted.
 * Returns {submitted, pending} so the caller can log it.
 */
export async function drainIndexNowQueue(env, limit = 100) {
  if (!env?.DB) return { submitted: 0, pending: 0 };
  let rows = [];
  try {
    const result = await env.DB.prepare(
      `SELECT url FROM indexnow_queue ORDER BY created_at ASC LIMIT ?`
    )
      .bind(limit)
      .all();
    rows = (result.results || []).map((row) => row.url).filter(Boolean);
  } catch (error) {
    // Table missing (migration not applied yet) is not a runtime error.
    if (!/no such table/i.test(String(error?.message || ''))) {
      console.error('[IndexNow] queue read failed:', error.message);
    }
    return { submitted: 0, pending: 0 };
  }
  if (!rows.length) return { submitted: 0, pending: 0 };

  const result = await submitIndexNowUrls(rows);
  if (!result.ok) {
    console.error(
      `[IndexNow] queue drain failed (${rows.length} kept): ${result.status || ''} ${result.error || ''}`
    );
    return { submitted: 0, pending: rows.length };
  }

  try {
    const placeholders = rows.map(() => '?').join(',');
    await env.DB.prepare(`DELETE FROM indexnow_queue WHERE url IN (${placeholders})`)
      .bind(...rows)
      .run();
  } catch (error) {
    console.error('[IndexNow] queue cleanup failed:', error.message);
  }
  return { submitted: rows.length, pending: 0 };
}
