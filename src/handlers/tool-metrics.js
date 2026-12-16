import { TOOL_LIST } from './tools-content.js';

export async function loadToolMetrics(database, days = 7) {
  const since = new Date(Date.now() - (Math.max(1, days) - 1) * 86400000).toISOString().slice(0, 10);
  const safe = (promise) => promise.catch(() => ({ results: [] }));
  const [eventRows, viewRows, botRows] = await Promise.all([
    safe(database.prepare(
      `SELECT tool, event, SUM(count) AS n FROM tool_events WHERE day >= ? GROUP BY tool, event`
    ).bind(since).all()),
    safe(database.prepare(
      `SELECT path, SUM(count) AS n FROM site_visits
        WHERE day >= ? AND client = 'browser' AND path LIKE '/tools/%' GROUP BY path`
    ).bind(since).all()),
    safe(database.prepare(
      `SELECT path, SUM(count) AS n FROM bot_hits
        WHERE day >= ? AND path LIKE '/tools/%' GROUP BY path`
    ).bind(since).all()),
  ]);
  const rows = new Map(TOOL_LIST.map((tool) => [tool.slug, {
    slug: tool.slug,
    name: tool.name,
    views: 0,
    bots: 0,
    use: 0,
    copy: 0,
    download: 0,
    verify: 0,
    upload: 0,
  }]));
  for (const row of eventRows.results || []) {
    const entry = rows.get(row.tool);
    if (!entry) continue;
    if (row.event in entry) entry[row.event] = Number(row.n) || 0;
  }
  for (const row of viewRows.results || []) {
    const slug = String(row.path || '').replace('/tools/', '');
    const entry = rows.get(slug);
    if (entry) entry.views = Number(row.n) || 0;
  }
  for (const row of botRows.results || []) {
    const slug = String(row.path || '').replace('/tools/', '');
    const entry = rows.get(slug);
    if (entry) entry.bots = Number(row.n) || 0;
  }
  return TOOL_LIST.map((tool) => rows.get(tool.slug));
}
