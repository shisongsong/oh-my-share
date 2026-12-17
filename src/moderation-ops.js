// Moderation actions shared by the admin panel, the public report endpoint and
// the hourly scanner. One place decides what "下架" means so that hiding from
// one entry point cannot leave the other surfaces (gallery, sitemap, feed)
// still showing the page.
import { getBucket, getDatabase } from './security.js';
import { siteKey } from './site-storage.js';
import { screenUpload } from './moderation.js';

const MAX_SCAN_BYTES = 400_000;

export function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

/**
 * Append to the moderation audit trail. Never throws: if the migration has not
 * been applied yet, moderation must still work.
 */
export async function logModeration(env, { fileId, action, actor = 'system', reason = '' }) {
  const database = getDatabase(env);
  // Empty fileId is used for system rows (the hourly sweep heartbeat), which is
  // why this only checks the database.
  if (!database) return;
  try {
    await database
      .prepare(
        `INSERT INTO moderation_log (file_id, action, actor, reason, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(
        String(fileId),
        String(action),
        String(actor || 'system').slice(0, 120),
        String(reason || '').slice(0, 300),
        nowSeconds()
      )
      .run();
  } catch (error) {
    console.error('[Moderation] audit log failed:', error.message);
  }
}

/**
 * Take a page down: 451 on every render path, out of the gallery/feed/sitemap.
 * `published_at` is cleared as well, because a page hidden for phishing used to
 * stay in the sitemap when it had been published before (the render paths check
 * reported_at, but the publisher did not).
 */
export async function hideFile(env, id, { actor = 'system', reason = '', action = 'hide' } = {}) {
  const database = getDatabase(env);
  if (!database) return { ok: false, error: 'Database unavailable' };
  const now = nowSeconds();
  try {
    const result = await database
      .prepare(
        `UPDATE files
            SET reported_at = COALESCE(reported_at, ?),
                published_at = CASE WHEN published_at IS NULL THEN published_at ELSE 0 END,
                report_count = CASE WHEN COALESCE(report_count, 0) < 1 THEN 1 ELSE report_count END
          WHERE id = ?`
      )
      .bind(now, id)
      .run();
    if (!result.meta || result.meta.changes === 0) {
      return { ok: false, error: 'Content not found' };
    }
  } catch (error) {
    console.error('[Moderation] hide failed:', error.message);
    return { ok: false, error: 'Database write failed' };
  }
  await logModeration(env, { fileId: id, action, actor, reason });
  return { ok: true };
}

export async function flagFile(env, id, { actor = 'system', reason = '', source = 'scanner', score = 0 } = {}) {
  const database = getDatabase(env);
  if (!database) return { ok: false, error: 'Database unavailable' };
  // Score 10 is reserved for high-confidence phishing shells (stego/blob
  // loaders that contain no credential field themselves). Hide them at once;
  // weaker brand/password matches still go to the admin review queue.
  if (Number(score) >= 10) {
    const hidden = await hideFile(env, id, { actor, reason, action: 'auto_hide' });
    if (hidden.ok) return { ok: true, hidden: true };
  }
  const now = nowSeconds();
  try {
    await database
      .prepare(
        `INSERT INTO moderation_pending (file_id, reason, source, score, created_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(file_id) DO UPDATE SET
           reason = excluded.reason,
           source = excluded.source,
           score = excluded.score,
           created_at = excluded.created_at`
      )
      .bind(id, String(reason || 'flagged by scanner').slice(0, 300), source, Number(score) || 0, now)
      .run();
  } catch (error) {
    console.error('[Moderation] pending write failed:', error.message);
    return { ok: false, error: 'Database write failed' };
  }
  await logModeration(env, { fileId: id, action: 'flag', actor, reason });
  return { ok: true };
}

export async function dismissPending(env, id, { actor = 'system', reason = '' } = {}) {
  const database = getDatabase(env);
  if (!database) return { ok: false, error: 'Database unavailable' };
  try {
    const result = await database
      .prepare('DELETE FROM moderation_pending WHERE file_id = ?')
      .bind(id)
      .run();
    if (!result.meta || result.meta.changes === 0) {
      return { ok: false, error: 'Pending item not found' };
    }
  } catch (error) {
    console.error('[Moderation] dismiss failed:', error.message);
    return { ok: false, error: 'Database write failed' };
  }
  await logModeration(env, { fileId: id, action: 'dismiss', actor, reason });
  return { ok: true };
}

/** Undo a takedown: clear the flag and drop the reports that caused it. */
export async function restoreFile(env, id, { actor = 'system', reason = '' } = {}) {
  const database = getDatabase(env);
  if (!database) return { ok: false, error: 'Database unavailable' };
  try {
    const result = await database
      .prepare(
        `UPDATE files
            SET reported_at = NULL, report_count = 0
          WHERE id = ?`
      )
      .bind(id)
      .run();
    if (!result.meta || result.meta.changes === 0) {
      return { ok: false, error: 'Content not found' };
    }
    await database.prepare('DELETE FROM reports WHERE file_id = ?').bind(id).run();
  } catch (error) {
    console.error('[Moderation] restore failed:', error.message);
    return { ok: false, error: 'Database write failed' };
  }
  await logModeration(env, { fileId: id, action: 'restore', actor, reason });
  return { ok: true };
}

/** Read the stored HTML for a single-file upload or the entry page of a folder. */
export async function readStoredHtml(env, id) {
  const database = getDatabase(env);
  const bucket = getBucket(env);
  if (!database || !bucket) return '';
  let record;
  try {
    record = await database
      .prepare('SELECT id, kind, entry_path, encrypted FROM files WHERE id = ?')
      .bind(id)
      .first();
  } catch {
    return '';
  }
  if (!record || Number(record.encrypted) === 1) return '';
  const key = record.kind === 'site' ? siteKey(id, record.entry_path || 'index.html') : id;
  try {
    const object = await bucket.get(key);
    if (!object) return '';
    const text = await object.text();
    return text.slice(0, MAX_SCAN_BYTES);
  } catch (error) {
    console.error('[Moderation] read failed:', error.message);
    return '';
  }
}

/**
 * Re-scan a stored upload and hide it if it now looks like a credential page.
 * Used by the report endpoint (one report whose reason is phishing is enough to
 * trigger a scan) and by the hourly sweep.
 */
export async function quarantineIfKit(env, id, { actor = 'system', action = 'auto_hide' } = {}) {
  const html = await readStoredHtml(env, id);
  if (!html) return { hidden: false };
  const screen = screenUpload({ html });
  if (!screen.suspicious) return { hidden: false, screen };
  const result = await hideFile(env, id, { actor, reason: screen.reason, action });
  if (!result.ok) return { hidden: false, screen, result };
  return { hidden: true, reason: screen.reason };
}

export async function flagIfKit(env, id, { actor = 'system', source = 'sweep' } = {}) {
  const html = await readStoredHtml(env, id);
  if (!html) return { flagged: false };
  const screen = screenUpload({ html });
  if (!screen.suspicious) return { flagged: false, screen };
  const result = await flagFile(env, id, {
    actor,
    source,
    reason: screen.reason,
    score: screen.score,
  });
  if (result.hidden) return { hidden: true, flagged: false, reason: screen.reason };
  return result.ok ? { flagged: true, reason: screen.reason } : { flagged: false, screen, result };
}

/**
 * Push a one-line alert to whatever chat the operator configured.
 *
 * `ALERT_WEBHOOK` accepts a Feishu/Lark group-bot URL, a WeCom group-bot URL, a
 * Slack incoming webhook, or any endpoint that takes {"text": "..."}. It is
 * optional: without it the alert is only visible in /admin.
 */
export async function notifyAdmin(env, text) {
  const hook = env && env.ALERT_WEBHOOK;
  if (!hook || typeof hook !== 'string') return false;
  let payload = { text };
  try {
    const host = new URL(hook).host.toLowerCase();
    if (host.includes('feishu') || host.includes('larksuite')) {
      payload = { msg_type: 'text', content: { text } };
    } else if (host === 'qyapi.weixin.qq.com') {
      payload = { msgtype: 'text', text: { content: text } };
    } else if (host === 'hooks.slack.com') {
      payload = { text };
    }
  } catch {
    return false;
  }
  try {
    await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000),
    });
    return true;
  } catch (error) {
    console.error('[Moderation] alert webhook failed:', error.message);
    return false;
  }
}

export function pendingAlertText({ id, reason, who = '系统' }) {
  return [
    `Oh My Share 安全提醒：${id} 被标记为待审核`,
    `原因：${reason || '未说明'}`,
    `触发：${who}`,
    `请到后台预览并决定是否下架：https://openanthropic.com/admin#pending`,
  ].join('\n');
}

export function takedownAlertText({ id, reason, who = '系统' }) {
  return [
    `Oh My Share 安全告警：已自动下架 ${id}`,
    `原因：${reason || '未说明'}`,
    `触发：${who}`,
    `处理：https://openanthropic.com/admin`,
  ].join('\n');
}
