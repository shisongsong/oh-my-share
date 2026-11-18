// Read-side helper for the traffic-quality numbers.
//
// The dashboard needs both the current day (still accumulating, only present in
// the raw counters) and closed days (snapshotted by the 09:00 cron). This module
// merges the two sources so every caller sees one shape.
import { TRAFFIC_KINDS } from './traffic.js';

const ZERO = () => ({
  total: 0,
  real: 0,
  partial: 0,
  scripted: 0,
  crawler: 0,
  selfcheck: 0,
  reads: 0,
});

function toCount(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function dayString(offsetDays) {
  return new Date(Date.now() - offsetDays * 86400000).toISOString().slice(0, 10);
}

export function emptyTrafficDay(day) {
  return { day, ...ZERO(), total: 0 };
}

/**
 * Last `days` calendar days (UTC), oldest first, with today last.
 * Never throws: a missing table (fresh database) yields zero rows.
 */
export async function loadTrafficDays(db, days = 7) {
  const span = Math.max(1, Math.min(120, Number(days) || 7));
  const ordered = [];
  for (let i = span - 1; i >= 0; i -= 1) ordered.push({ ...emptyTrafficDay(dayString(i)) });

  if (!db) return ordered;

  const startDay = dayString(span - 1);
  const byDay = new Map(ordered.map((row) => [row.day, row]));

  try {
    const flow = await db
      .prepare(
        `SELECT day, kind, count FROM traffic_flow
          WHERE day >= ? AND day <= ?`
      )
      .bind(startDay, dayString(0))
      .all();
    for (const row of flow.results || []) {
      const target = byDay.get(row.day);
      if (!target) continue;
      if (!TRAFFIC_KINDS.includes(row.kind)) continue;
      target[row.kind] += toCount(row.count);
      target.total += toCount(row.count);
    }
  } catch (error) {
    console.error('[Traffic] flow query failed:', error.message);
  }

  // The cron snapshot wins for closed days: it is what the daily task reported
  // and it keeps its value even if raw counters are ever pruned.
  try {
    const snap = await db
      .prepare(
        `SELECT day, total, real, partial, scripted, crawler, selfcheck, reads
           FROM traffic_daily WHERE day >= ? AND day <= ?`
      )
      .bind(startDay, dayString(0))
      .all();
    for (const row of snap.results || []) {
      const target = byDay.get(row.day);
      if (!target) continue;
      // Prefer the frozen snapshot, but never let a snapshot written before the
      // day finished (or before the counters existed) hide newer raw counts.
      if (toCount(row.total) < target.total) continue;
      target.total = toCount(row.total);
      target.real = toCount(row.real);
      target.partial = toCount(row.partial);
      target.scripted = toCount(row.scripted);
      target.crawler = toCount(row.crawler);
      target.selfcheck = toCount(row.selfcheck);
      target.reads = toCount(row.reads);
    }
  } catch (error) {
    console.error('[Traffic] snapshot query failed:', error.message);
  }

  // Renders are the only hard evidence of a human; read them for every day so
  // today (no snapshot yet) is not shown as zero.
  try {
    const renders = await db
      .prepare(
        `SELECT day, SUM(count) AS n FROM page_renders
          WHERE day >= ? AND day <= ? GROUP BY day`
      )
      .bind(startDay, dayString(0))
      .all();
    for (const row of renders.results || []) {
      const target = byDay.get(row.day);
      if (!target) continue;
      const reads = toCount(row.n);
      // Snapshot rows already carry reads; only fill when it is missing.
      if (!target.reads) target.reads = reads;
    }
  } catch (error) {
    console.error('[Traffic] render query failed:', error.message);
  }

  return ordered;
}

/**
 * @param {Array<{total:number,real:number,partial:number,scripted:number,crawler:number,selfcheck:number,reads:number}>} rows
 */
export function summarizeTraffic(rows) {
  const sum = { ...ZERO(), days: 0 };
  for (const row of rows || []) {
    sum.days += 1;
    for (const key of ['total', 'real', 'partial', 'scripted', 'crawler', 'selfcheck', 'reads']) {
      sum[key] += toCount(row[key]);
    }
  }
  // "Invalid" is everything that was not a browser-shaped client: our own audit
  // scripts, search crawlers and header-less fetchers all inflate the request
  // count without being a visitor.
  sum.invalid = sum.scripted + sum.crawler + sum.selfcheck;
  sum.realPct = sum.total ? Math.round((sum.real / sum.total) * 1000) / 10 : 0;
  sum.invalidPct = sum.total ? Math.round((sum.invalid / sum.total) * 1000) / 10 : 0;
  // Read rate is measured against "real" visits: it answers "of the sessions
  // that looked like a browser, how many actually rendered?" - which is the
  // honest ceiling, because headless browsers also look like a browser.
  sum.readOfRealPct = sum.real ? Math.round((sum.reads / sum.real) * 1000) / 10 : 0;
  return sum;
}
