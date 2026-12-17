// Daily monitoring handler - runs via Cloudflare Cron Trigger
// Collects analytics data and stores in D1

import { purgeExpiredFiles } from './purge.js';
import { TRAFFIC_KINDS } from './traffic.js';
import { submitIndexNowUrls, drainIndexNowQueue } from './indexnow.js';
import { flagIfKit, logModeration, notifyAdmin, takedownAlertText } from '../moderation-ops.js';

export async function runDailyMonitor(env, options = {}) {
  const today = new Date().toISOString().split('T')[0];
  console.log(`[Monitor] Running daily monitor for ${today}`);

  // Each step is isolated: a failure in one must not skip the others (the
  // snapshot used to be skipped entirely whenever purge threw).
  const results = {};

  try {
    results.purged = await purgeExpiredFiles(env, 500);
  } catch (error) {
    console.error(`[Monitor] purge failed: ${error.message}`);
  }

  try {
    const stats = await collectStats(env, today);
    await saveDailySnapshot(env, today, stats);
    results.stats = stats;
  } catch (error) {
    console.error(`[Monitor] daily snapshot failed: ${error.message}`);
  }

  try {
    results.seo = await saveSeoSnapshot(env, today);
  } catch (error) {
    console.error(`[Monitor] seo snapshot failed: ${error.message}`);
  }

  // Valid vs invalid traffic is the number the operator actually asks for; the
  // raw counters cannot answer it on their own (see migration 0022).
  try {
    results.traffic = await saveTrafficSnapshot(env, today);
    console.log(
      `[Monitor] traffic ${results.traffic.day}: real=${results.traffic.real} invalid=${results.traffic.invalid} ` +
        `total=${results.traffic.total} reads=${results.traffic.reads} | ` +
        `7d real=${results.traffic.week.real}/${results.traffic.week.total}`
    );
  } catch (error) {
    console.error(`[Monitor] traffic snapshot failed: ${error.message}`);
  }

  if (!options.skipIndexNow) {
    try {
      await submitIndexNow(env);
    } catch (error) {
      console.error(`[Monitor] indexnow failed: ${error.message}`);
    }
  }

  console.log(`[Monitor] Done: ${JSON.stringify(results)}`);
}

async function submitIndexNow(env) {
  const urls = [
    'https://openanthropic.com/',
    'https://openanthropic.com/html-viewer',
    'https://openanthropic.com/code-share',
    'https://openanthropic.com/codepen-alternative',
    'https://openanthropic.com/ai-html-publish',
    'https://openanthropic.com/gallery',
  ];

  try {
    const recent = await env.DB.prepare(
      `SELECT id FROM files
       WHERE encrypted = 0 AND password_hash IS NULL
         AND published_at > 0
         AND reported_at IS NULL
         AND (expires_at IS NULL OR expires_at = 0 OR expires_at > strftime('%s','now'))
       ORDER BY created_at DESC LIMIT 100`
    ).all();

    for (const row of recent.results || []) {
      urls.push(`https://openanthropic.com/gallery/${row.id}`);
    }

    // Reported/taken-down content: ask engines to recrawl so they drop it (451)
    const reported = await env.DB.prepare(
      `SELECT id FROM files
       WHERE reported_at IS NOT NULL
       ORDER BY reported_at DESC LIMIT 20`
    ).all();

    for (const row of reported.results || []) {
      urls.push(`https://openanthropic.com/view/${row.id}`);
    }
  } catch (error) {
    console.error(`[Monitor] IndexNow: failed to list files: ${error.message}`);
  }

  const result = await submitIndexNowUrls(urls);
  console.log(
    `[Monitor] IndexNow: ${result.ok ? 'ok' : 'failed'} (${result.status || result.error || ''}) for ${urls.length} URLs`
  );
}

async function collectStats(env, date) {
  const db = env.DB;

  // Total shares
  const totalShares = await db
    .prepare('SELECT COUNT(*) as count FROM files')
    .first();

  // Shares today
  const startOfDay = Math.floor(new Date(date + 'T00:00:00Z').getTime() / 1000);
  const endOfDay = startOfDay + 86400;

  const sharesToday = await db
    .prepare('SELECT COUNT(*) as count FROM files WHERE created_at >= ? AND created_at < ?')
    .bind(startOfDay, endOfDay)
    .first();

  // Total users
  const totalUsers = await db
    .prepare('SELECT COUNT(*) as count FROM users')
    .first();

  // New users today
  const newUsersToday = await db
    .prepare('SELECT COUNT(*) as count FROM users WHERE created_at >= ? AND created_at < ?')
    .bind(startOfDay, endOfDay)
    .first();

  // Recent shares (last 10)
  const recentShares = await db
    .prepare('SELECT id, filename, created_at FROM files ORDER BY created_at DESC LIMIT 10')
    .all();

  return {
    totalShares: totalShares?.count || 0,
    sharesToday: sharesToday?.count || 0,
    totalUsers: totalUsers?.count || 0,
    newUsersToday: newUsersToday?.count || 0,
    recentShares: recentShares?.results || [],
  };
}

async function saveDailySnapshot(env, date, stats) {
  const db = env.DB;

  // Create table if not exists. Previously used db.exec(), which never
  // created the table in production, so nothing was ever recorded.
  await db
    .prepare(`
      CREATE TABLE IF NOT EXISTS daily_stats (
        date TEXT PRIMARY KEY,
        total_shares INTEGER,
        shares_today INTEGER,
        total_users INTEGER,
        new_users_today INTEGER,
        created_at INTEGER
      )
    `)
    .run();

  // Upsert snapshot
  await db
    .prepare(`
      INSERT INTO daily_stats (date, total_shares, shares_today, total_users, new_users_today, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(date) DO UPDATE SET
        total_shares = excluded.total_shares,
        shares_today = excluded.shares_today,
        total_users = excluded.total_users,
        new_users_today = excluded.new_users_today,
        created_at = excluded.created_at
    `)
    .bind(
      date,
      stats.totalShares,
      stats.sharesToday,
      stats.totalUsers,
      stats.newUsersToday,
      Math.floor(Date.now() / 1000)
    )
    .run();
}

// Referrer buckets used by the weekly SEO review.
const SEARCH_HOSTS = /(^|\.)(google|bing|yandex|baidu|duckduckgo|yahoo|so\.com|sogou|naver|ecosia|brave|startpage)\./i;
const AI_HOSTS = /(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|anthropic\.com|copilot\.microsoft\.com|gemini\.google\.com|you\.com|phind\.com|poe\.com)/i;
const SOCIAL_HOSTS = /(twitter\.com|x\.com|t\.co|facebook\.com|linkedin\.com|reddit\.com|news\.ycombinator\.com|instagram\.com|weibo\.com|zhihu\.com|youtube\.com|tiktok\.com|threads\.net|mastodon)/i;

function bucketReferer(host) {
  if (!host) return 'direct';
  // Badge clicks are same-site navigation: still a direct visit, but they are
  // the viral loop rather than the owner.
  if (host.startsWith('utm:')) return 'direct';
  if (SEARCH_HOSTS.test(host)) return 'search';
  if (AI_HOSTS.test(host)) return 'ai';
  if (SOCIAL_HOSTS.test(host)) return 'social';
  return 'other';
}

// Snapshot yesterday's traffic so daily comparisons don't need a full table
// scan, and so the trend survives site_visits growing large.
async function saveSeoSnapshot(env, today) {
  const db = env.DB;

  // Same defensive creation as daily_stats: analytics tables must not depend on
  // a migration having been applied by hand.
  await db
    .prepare(`
      CREATE TABLE IF NOT EXISTS seo_daily (
        day TEXT PRIMARY KEY,
        views INTEGER NOT NULL DEFAULT 0,
        direct_views INTEGER NOT NULL DEFAULT 0,
        search_views INTEGER NOT NULL DEFAULT 0,
        social_views INTEGER NOT NULL DEFAULT 0,
        ai_views INTEGER NOT NULL DEFAULT 0,
        other_views INTEGER NOT NULL DEFAULT 0,
        top_paths TEXT,
        top_referers TEXT,
        shares INTEGER NOT NULL DEFAULT 0,
        new_users INTEGER NOT NULL DEFAULT 0,
        mcp_calls INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )
    `)
    .run();

  const yesterday = new Date(new Date(`${today}T00:00:00Z`).getTime() - 86400000)
    .toISOString()
    .slice(0, 10);

  const rows = await db
    .prepare('SELECT path, referer, count FROM site_visits WHERE day = ?')
    .bind(yesterday)
    .all();
  const visits = rows.results || [];
  if (visits.length === 0) return null;

  const totals = { direct: 0, search: 0, social: 0, ai: 0, other: 0 };
  const byPath = new Map();
  const byReferer = new Map();

  for (const row of visits) {
    const count = row.count || 0;
    totals[bucketReferer(row.referer)] += count;
    byPath.set(row.path, (byPath.get(row.path) || 0) + count);
    if (row.referer) byReferer.set(row.referer, (byReferer.get(row.referer) || 0) + count);
  }

  const topPaths = [...byPath.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
  const topReferers = [...byReferer.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);

  const startOfDay = Math.floor(new Date(`${yesterday}T00:00:00Z`).getTime() / 1000);
  const endOfDay = startOfDay + 86400;

  const shares = await db
    .prepare('SELECT COUNT(*) AS count FROM files WHERE created_at >= ? AND created_at < ?')
    .bind(startOfDay, endOfDay)
    .first();
  const newUsers = await db
    .prepare('SELECT COUNT(*) AS count FROM users WHERE created_at >= ? AND created_at < ?')
    .bind(startOfDay, endOfDay)
    .first();
  const mcpCalls = await db
    .prepare('SELECT COUNT(*) AS count FROM mcp_calls WHERE created_at >= ? AND created_at < ?')
    .bind(startOfDay, endOfDay)
    .first();

  await db
    .prepare(`
      INSERT INTO seo_daily (day, views, direct_views, search_views, social_views, ai_views,
        other_views, top_paths, top_referers, shares, new_users, mcp_calls, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(day) DO UPDATE SET
        views = excluded.views, direct_views = excluded.direct_views,
        search_views = excluded.search_views, social_views = excluded.social_views,
        ai_views = excluded.ai_views, other_views = excluded.other_views,
        top_paths = excluded.top_paths, top_referers = excluded.top_referers,
        shares = excluded.shares, new_users = excluded.new_users,
        mcp_calls = excluded.mcp_calls, created_at = excluded.created_at
    `)
    .bind(
      yesterday,
      totals.direct + totals.search + totals.social + totals.ai + totals.other,
      totals.direct,
      totals.search,
      totals.social,
      totals.ai,
      totals.other,
      JSON.stringify(topPaths),
      JSON.stringify(topReferers),
      shares?.count || 0,
      newUsers?.count || 0,
      mcpCalls?.count || 0,
      Math.floor(Date.now() / 1000)
    )
    .run();

  return { day: yesterday, views: [...byPath.values()].reduce((a, b) => a + b, 0), ...totals };
}

// Daily traffic-quality snapshot.
//
// Classifies yesterday's page requests into real / partial / scripted / crawler
// / selfcheck from the raw traffic_flow counters, adds the page-render beacon
// (the only signal a fetch cannot fake), and rolls up the last seven days so the
// 09:00 run reports both a daily and a weekly figure.
async function saveTrafficSnapshot(env, today) {
  const db = env.DB;
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86400000)
    .toISOString()
    .slice(0, 10);
  const weekStart = new Date(Date.parse(`${yesterday}T00:00:00Z`) - 6 * 86400000)
    .toISOString()
    .slice(0, 10);

  const counts = Object.fromEntries(TRAFFIC_KINDS.map((kind) => [kind, 0]));
  const flow = await db
    .prepare('SELECT kind, count FROM traffic_flow WHERE day = ?')
    .bind(yesterday)
    .all();
  for (const row of flow.results || []) {
    if (row.kind in counts) counts[row.kind] = Number(row.count) || 0;
  }

  const readsRow = await db
    .prepare('SELECT COALESCE(SUM(count), 0) AS n FROM page_renders WHERE day = ?')
    .bind(yesterday)
    .first();
  const reads = Number(readsRow?.n) || 0;
  const total = TRAFFIC_KINDS.reduce((sum, kind) => sum + counts[kind], 0);
  const invalid = counts.scripted + counts.crawler + counts.selfcheck;

  await db
    .prepare(
      `INSERT INTO traffic_daily
         (day, total, real, partial, scripted, crawler, selfcheck, reads, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(day) DO UPDATE SET
         total = excluded.total, real = excluded.real, partial = excluded.partial,
         scripted = excluded.scripted, crawler = excluded.crawler,
         selfcheck = excluded.selfcheck, reads = excluded.reads,
         created_at = excluded.created_at`
    )
    .bind(
      yesterday,
      total,
      counts.real,
      counts.partial,
      counts.scripted,
      counts.crawler,
      counts.selfcheck,
      reads,
      Math.floor(Date.now() / 1000)
    )
    .run();

  const weekRow = await db
    .prepare(
      `SELECT COALESCE(SUM(total), 0) AS total, COALESCE(SUM(real), 0) AS real,
              COALESCE(SUM(partial), 0) AS partial, COALESCE(SUM(scripted), 0) AS scripted,
              COALESCE(SUM(crawler), 0) AS crawler, COALESCE(SUM(selfcheck), 0) AS selfcheck,
              COALESCE(SUM(reads), 0) AS reads
         FROM traffic_daily WHERE day >= ? AND day <= ?`
    )
    .bind(weekStart, yesterday)
    .first();

  const week = {
    total: Number(weekRow?.total) || 0,
    real: Number(weekRow?.real) || 0,
    partial: Number(weekRow?.partial) || 0,
    scripted: Number(weekRow?.scripted) || 0,
    crawler: Number(weekRow?.crawler) || 0,
    selfcheck: Number(weekRow?.selfcheck) || 0,
    reads: Number(weekRow?.reads) || 0,
  };
  week.invalid = week.scripted + week.crawler + week.selfcheck;
  week.realPct = week.total ? Math.round((week.real / week.total) * 1000) / 10 : 0;
  week.invalidPct = week.total ? Math.round((week.invalid / week.total) * 1000) / 10 : 0;
  week.readPct = week.total ? Math.round((week.reads / week.total) * 1000) / 10 : 0;

  return {
    day: yesterday,
    total,
    ...counts,
    invalid,
    reads,
    realPct: total ? Math.round((counts.real / total) * 1000) / 10 : 0,
    invalidPct: total ? Math.round((invalid / total) * 1000) / 10 : 0,
    readPct: total ? Math.round((reads / total) * 1000) / 10 : 0,
    week,
    weekStart,
  };
}

// Hourly re-scan of recent uploads.
//
// Upload-time screening only knows the patterns we shipped in the current
// deploy; a kit that gets past it (or a rule added after the fact) would sit
// live until the 09:00 run — which is exactly how 41861a7713 was found by
// Google instead of by us. This sweep re-reads the stored entry document of
// every upload from the last few hours and hides anything that now matches.
const SWEEP_LOOKBACK_SECONDS = 3 * 3600;
const SWEEP_MAX_SCAN = 60;

export async function sweepRecentUploads(env) {
  const db = env.DB;
  if (!db) return { scanned: 0, flagged: 0 };

  const since = Math.floor(Date.now() / 1000) - SWEEP_LOOKBACK_SECONDS;
  let rows = [];
  try {
    const result = await db
      .prepare(
        `SELECT id, filename, kind, created_at
           FROM files
          WHERE typeof(created_at) = 'integer'
            AND created_at >= ?
            AND reported_at IS NULL
          ORDER BY created_at DESC
          LIMIT ?`
      )
      .bind(since, SWEEP_MAX_SCAN)
      .all();
    rows = result.results || [];
  } catch (error) {
    console.error(`[Sweep] query failed: ${error.message}`);
    await logModeration(env, {
      fileId: '',
      action: 'sweep_run',
      actor: 'auto:hourly',
      reason: `error: ${error.message}`.slice(0, 200),
    });
    return { scanned: 0, flagged: 0 };
  }

  const hits = [];
  const hiddenHits = [];
  for (const row of rows) {
    try {
      const result = await flagIfKit(env, row.id, {
        actor: 'auto:hourly',
        source: 'sweep',
      });
      if (result.hidden) hiddenHits.push({ id: row.id, reason: result.reason });
      else if (result.flagged) hits.push({ id: row.id, reason: result.reason });
    } catch (error) {
      console.error(`[Sweep] scan failed for ${row.id}: ${error.message}`);
    }
  }

  // Pages published since the last drain: ping the engines within the hour
  // instead of waiting for the next 09:00 run.
  try {
    const drained = await drainIndexNowQueue(env);
    if (drained.submitted || drained.pending) {
      console.log(`[Sweep] indexnow submitted=${drained.submitted} pending=${drained.pending}`);
    }
  } catch (error) {
    console.error(`[Sweep] indexnow drain failed: ${error.message}`);
  }

  console.log(`[Sweep] scanned ${rows.length}, auto-hidden ${hiddenHits.length}, pending ${hits.length}`);
  // Heartbeat so /admin can show that the watchdog is actually alive; a cron
  // that silently stopped would otherwise look identical to "nothing found".
  await logModeration(env, {
    fileId: '',
    action: 'sweep_run',
    actor: 'auto:hourly',
    reason: `scanned=${rows.length} flagged=${hits.length} hidden=${hiddenHits.length}`,
  });
  if (hiddenHits.length) {
    console.log(`[Sweep] auto-hidden ${hiddenHits.length}: ${hiddenHits.map((hit) => hit.id).join(', ')}`);
    await notifyAdmin(
      env,
      takedownAlertText({
        id: hiddenHits.map((hit) => hit.id).join(', '),
        reason: hiddenHits.map((hit) => hit.reason).join('; '),
        who: '每小时扫描',
      })
    );
  }
  if (hits.length) {
    console.log(`[Sweep] flagged ${hits.length}: ${hits.map((hit) => hit.id).join(', ')}`);
    await notifyAdmin(
      env,
      [
        `Oh My Share 安全提醒：每小时扫描标记 ${hits.length} 个待审核上传`,
        ...hits.slice(0, 5).map((hit) => `· ${hit.id} — ${hit.reason}`),
        '处理：https://openanthropic.com/admin#pending',
      ].join('\n')
    );
  }

  return { scanned: rows.length, flagged: hits.length, hidden: hiddenHits.length, hits };
}
