import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { TOOL_LIST } from '../src/handlers/tools-content.js';

const run = promisify(execFile);
const DB = 'oh-my-share-db';
const args = process.argv.slice(2);
const daysIndex = args.indexOf('--days');
const days = daysIndex >= 0 ? Math.max(1, Number(args[daysIndex + 1]) || 7) : 7;
const asJson = args.includes('--json');
const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);

async function query(sql) {
  try {
    const { stdout } = await run('npx', ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql], { maxBuffer: 20 * 1024 * 1024 });
    const parsed = JSON.parse(stdout.slice(stdout.indexOf('[')));
    return parsed[0]?.results || [];
  } catch (error) {
    console.error(`D1 query failed: ${String(error.message).split('\n')[0]}`);
    return [];
  }
}

const [eventRows, viewRows, botRows] = await Promise.all([
  query(`SELECT tool, event, SUM(count) AS n FROM tool_events WHERE day >= '${since}' GROUP BY tool, event`),
  query(`SELECT path, SUM(count) AS n FROM site_visits WHERE day >= '${since}' AND client = 'browser' AND path LIKE '/tools/%' GROUP BY path`),
  query(`SELECT path, SUM(count) AS n FROM bot_hits WHERE day >= '${since}' AND path LIKE '/tools/%' GROUP BY path`),
]);

const rows = new Map(TOOL_LIST.map((tool) => [tool.slug, { slug: tool.slug, name: tool.name, views: 0, bots: 0, use: 0, copy: 0, download: 0, verify: 0, upload: 0 }]));
for (const row of eventRows) {
  const entry = rows.get(row.tool);
  if (entry && row.event in entry) entry[row.event] = Number(row.n) || 0;
}
for (const row of viewRows) {
  const entry = rows.get(String(row.path || '').replace('/tools/', ''));
  if (entry) entry.views = Number(row.n) || 0;
}
for (const row of botRows) {
  const entry = rows.get(String(row.path || '').replace('/tools/', ''));
  if (entry) entry.bots = Number(row.n) || 0;
}
const results = TOOL_LIST.map((tool) => rows.get(tool.slug));
if (asJson) {
  console.log(JSON.stringify({ since, days, tools: results }, null, 2));
  process.exit(0);
}
console.log(`\nTool metrics — last ${days} days (since ${since})`);
console.log('tool'.padEnd(18), 'views'.padStart(6), 'bots'.padStart(6), 'use'.padStart(5), 'copy'.padStart(5), 'down'.padStart(5), 'verify'.padStart(6), 'upload'.padStart(6), 'use/visit'.padStart(10));
for (const tool of results) {
  const rate = tool.views ? `${Math.round((tool.use / tool.views) * 100)}%` : '—';
  console.log(tool.slug.padEnd(18), String(tool.views).padStart(6), String(tool.bots).padStart(6), String(tool.use).padStart(5), String(tool.copy).padStart(5), String(tool.download).padStart(5), String(tool.verify).padStart(6), String(tool.upload).padStart(6), rate.padStart(10));
}
console.log('\nNote: views are browser-shaped requests; bots are search/crawler hits; events are anonymous counters without input content or identities.\n');
