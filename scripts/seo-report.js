// Daily SEO/GEO report for openanthropic.com.
//
// Reads the traffic tables directly from the remote D1 database and prints a
// compact report: yesterday vs the 7 days before, which pages earn visits,
// where visitors come from, and whether search engines actually crawl us.
//
// Usage: node scripts/seo-report.js [--days 7]

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const DB = 'oh-my-share-db';

const argDays = Number(process.argv[process.argv.indexOf('--days') + 1]);
const DAYS = Number.isFinite(argDays) && argDays > 0 ? argDays : 7;

async function query(sql) {
  try {
    const { stdout } = await run(
      'npx',
      ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql],
      { maxBuffer: 20 * 1024 * 1024 }
    );
    const start = stdout.indexOf('[');
    const parsed = JSON.parse(stdout.slice(start));
    return parsed[0]?.results || [];
  } catch (error) {
    console.error(`query failed: ${error.message.split('\n')[0]}`);
    return [];
  }
}

const num = (value) => Number(value) || 0;
const pad = (value, width) => String(value).padStart(width);

function bar(value, max, width = 24) {
  if (!max) return '';
  const filled = Math.round((value / max) * width);
  return '█'.repeat(filled);
}

async function main() {
  const daily = await query(
    `SELECT day, SUM(count) AS views FROM site_visits GROUP BY day ORDER BY day DESC LIMIT ${DAYS + 1}`
  );
  const browserDaily = await query(
    `SELECT day, SUM(CASE WHEN client = 'browser' THEN count ELSE 0 END) AS browser
     FROM client_mix WHERE day >= date('now', '-${DAYS} day') GROUP BY day`
  );
  const browserByDay = new Map(browserDaily.map((row) => [row.day, num(row.browser)]));

  // Rank pages by real browser sessions, not by every fetch: one crawler that
  // fakes a browser UA walks the footer and used to dominate this list.
  const paths = await query(
    `SELECT path, SUM(count) AS views FROM site_visits
     WHERE day >= date('now', '-${DAYS} day') AND client = 'browser'
     GROUP BY path ORDER BY views DESC LIMIT 14`
  );
  const fetchPaths = await query(
    `SELECT path, SUM(count) AS views FROM site_visits
     WHERE day >= date('now', '-${DAYS} day') GROUP BY path ORDER BY views DESC LIMIT 8`
  );
  const referers = await query(
    `SELECT CASE WHEN referer = '' THEN '(direct)' ELSE referer END AS host, SUM(count) AS views
     FROM site_visits WHERE day >= date('now', '-${DAYS} day')
     GROUP BY host ORDER BY views DESC LIMIT 12`
  );
  const bots = await query(
    `SELECT bot, SUM(count) AS hits FROM bot_hits
     WHERE day >= date('now', '-${DAYS} day') AND bot != 'selfcheck'
     GROUP BY bot ORDER BY hits DESC`
  );
  const botPaths = await query(
    `SELECT path, SUM(count) AS hits FROM bot_hits
     WHERE day >= date('now', '-${DAYS} day') AND bot != 'selfcheck'
     GROUP BY path ORDER BY hits DESC LIMIT 10`
  );
  const shares = await query(
    `SELECT date(created_at, 'unixepoch') AS day, COUNT(*) AS n FROM files
     WHERE created_at > strftime('%s','now') - ${DAYS} * 86400 GROUP BY day ORDER BY day DESC`
  );
  const clients = await query(
    `SELECT client, SUM(count) AS n FROM client_mix
     WHERE day >= date('now', '-${DAYS} day') GROUP BY client ORDER BY n DESC`
  );
  const renders = await query(
    `SELECT path, SUM(count) AS n FROM page_renders
     WHERE day >= date('now', '-${DAYS} day') GROUP BY path ORDER BY n DESC LIMIT 10`
  );
  const renderDaily = await query(
    `SELECT day, SUM(count) AS n FROM page_renders
     WHERE day >= date('now', '-${DAYS} day') GROUP BY day`
  );
  const flowRows = await query(
    `SELECT day, kind, SUM(count) AS n FROM traffic_flow
     WHERE day >= date('now', '-${DAYS} day') GROUP BY day, kind`
  );
  const trafficSnapshots = await query(
    `SELECT day, total, real, partial, scripted, crawler, selfcheck, reads FROM traffic_daily
     WHERE day >= date('now', '-${DAYS} day')`
  );
  const totals = await query(
    `SELECT (SELECT COUNT(*) FROM files) AS files, (SELECT COUNT(*) FROM users) AS users,
            (SELECT COUNT(*) FROM mcp_calls) AS mcp_calls`
  );

  console.log(`\n=== openanthropic.com — ${DAYS}-day SEO report (${new Date().toISOString().slice(0, 10)}) ===\n`);

  // --- traffic trend -------------------------------------------------------
  const views = daily.map((row) => ({ day: row.day, views: num(row.views) }));
  const yesterday = views[0];
  const baseline = views.slice(1).filter((row) => row.views > 0);
  const avg = baseline.length ? baseline.reduce((sum, row) => sum + row.views, 0) / baseline.length : 0;
  const maxDay = Math.max(...views.map((row) => row.views), 1);

  console.log('Daily views  (all fetches  | real browser sessions)');
  for (const row of views) {
    const browser = browserByDay.get(row.day);
    const browserLabel = browser === undefined ? '   -' : pad(browser, 4);
    console.log(`  ${row.day}  ${pad(row.views, 5)}  ${browserLabel}  ${bar(row.views, maxDay)}`);
  }
  if (yesterday) {
    const delta = yesterday.views - avg;
    const pct = avg ? ((delta / avg) * 100).toFixed(0) : 'n/a';
    const browser = browserByDay.get(yesterday.day);
    const browserNote = browser === undefined ? '' : `, of which ${browser} real browser sessions`;
    console.log(`  → latest ${yesterday.views} fetches${browserNote}, ${DAYS}-day avg ${avg.toFixed(0)}, ${delta >= 0 ? '+' : ''}${pct}%`);
  }

  // --- valid vs invalid ----------------------------------------------------
  // traffic_flow counts every HTML request; a day that the 09:00 cron already
  // snapshotted takes its frozen numbers, today falls back to the live counters.
  const renderDayMap = new Map(renderDaily.map((row) => [row.day, num(row.n)]));
  const trafficByDay = new Map();
  const blankDay = (day) => ({
    day, total: 0, real: 0, partial: 0, scripted: 0, crawler: 0, selfcheck: 0, reads: 0,
  });
  for (const row of flowRows) {
    const entry = trafficByDay.get(row.day) || blankDay(row.day);
    if (row.kind in entry && row.kind !== 'day' && row.kind !== 'total' && row.kind !== 'reads') {
      entry[row.kind] += num(row.n);
      entry.total += num(row.n);
    }
    trafficByDay.set(row.day, entry);
  }
  for (const row of trafficSnapshots) {
    const entry = trafficByDay.get(row.day) || blankDay(row.day);
    entry.total = num(row.total);
    entry.real = num(row.real);
    entry.partial = num(row.partial);
    entry.scripted = num(row.scripted);
    entry.crawler = num(row.crawler);
    entry.selfcheck = num(row.selfcheck);
    entry.reads = num(row.reads);
    trafficByDay.set(row.day, entry);
  }
  const trafficDays = [...trafficByDay.values()]
    .map((row) => ({ ...row, reads: row.reads || renderDayMap.get(row.day) || 0 }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.day.localeCompare(a.day));

  console.log('\nTraffic quality  (req = all HTML requests, real = browser-shaped visitor)');
  if (!trafficDays.length) {
    console.log('  no traffic_flow data yet (migration 0022 / first day of collection)');
  } else {
    console.log('  day          req   real  invalid  unclear  reads  read/real  real%');
    const trafficSum = { total: 0, real: 0, partial: 0, scripted: 0, crawler: 0, selfcheck: 0, reads: 0 };
    for (const row of trafficDays) {
      const invalid = row.scripted + row.crawler + row.selfcheck;
      const realPct = row.total ? ((row.real / row.total) * 100).toFixed(1) : '0.0';
      for (const key of Object.keys(trafficSum)) trafficSum[key] += row[key];
      // read/real is the honest quality signal: headless clients send browser
      // headers and inflate "real", but they do not render the page.
      const readRate = row.real ? `${Math.round((row.reads / row.real) * 100)}%` : '-';
      console.log(
        `  ${row.day}  ${pad(row.total, 5)}  ${pad(row.real, 5)}  ${pad(invalid, 7)}  ${pad(row.partial, 7)}  ${pad(row.reads, 5)}  ${String(readRate).padStart(9)}  ${String(realPct).padStart(5)}%`
      );
    }
    const invalidSum = trafficSum.scripted + trafficSum.crawler + trafficSum.selfcheck;
    const share = trafficSum.total ? ((trafficSum.real / trafficSum.total) * 100).toFixed(1) : '0.0';
    const sumReadRate = trafficSum.real ? `${Math.round((trafficSum.reads / trafficSum.real) * 100)}%` : '-';
    console.log(
      `  ${String(`合计 ${trafficDays.length}d`).padEnd(11)}  ${pad(trafficSum.total, 5)}  ${pad(trafficSum.real, 5)}  ${pad(invalidSum, 7)}  ${pad(trafficSum.partial, 7)}  ${pad(trafficSum.reads, 5)}  ${String(sumReadRate).padStart(9)}  ${String(share).padStart(5)}%`
    );
    console.log(
      `  → invalid split: scripted ${trafficSum.scripted} + crawler ${trafficSum.crawler} + selfcheck ${trafficSum.selfcheck}`
    );
  }

  // --- where traffic lands -------------------------------------------------
  console.log(`\nTop pages opened by real browsers (${DAYS}d)`);
  const maxPath = Math.max(...paths.map((row) => num(row.views)), 1);
  for (const row of paths) {
    console.log(`  ${pad(row.views, 5)}  ${bar(num(row.views), maxPath)}  ${row.path}`);
  }

  if (fetchPaths.length) {
    const topFetch = fetchPaths
      .filter((row) => !paths.some((browserRow) => browserRow.path === row.path))
      .slice(0, 5);
    if (topFetch.length) {
      console.log('  fetched but not opened by browsers:');
      for (const row of topFetch) console.log(`    ${pad(row.views, 4)}  ${row.path}`);
    }
  }

  console.log(`\nReferrers (${DAYS}d)`);
  const maxRef = Math.max(...referers.map((row) => num(row.views)), 1);
  for (const row of referers) {
    console.log(`  ${pad(row.views, 5)}  ${bar(num(row.views), maxRef)}  ${row.host}`);
  }

  const searchViews = referers
    .filter((row) => /google|bing|yandex|baidu|duckduckgo|so\.com|sogou|yahoo|naver/i.test(row.host))
    .reduce((sum, row) => sum + num(row.views), 0);
  const totalViews = referers.reduce((sum, row) => sum + num(row.views), 0);
  console.log(
    `  → search-engine visits: ${searchViews} of ${totalViews} (${totalViews ? ((searchViews / totalViews) * 100).toFixed(1) : 0}%)`
  );

  // --- crawl coverage ------------------------------------------------------
  console.log(`\nCrawler hits (${DAYS}d)`);
  if (!bots.length) {
    console.log('  none recorded (bot_hits only exists after migration 0017 is deployed)');
  } else {
    for (const row of bots) console.log(`  ${pad(row.hits, 5)}  ${row.bot}`);
    if (botPaths.length) {
      console.log('  top crawled paths:');
      for (const row of botPaths) console.log(`    ${pad(row.hits, 4)}  ${row.path}`);
    }
  }

  // --- who is actually browsing -------------------------------------------
  if (clients.length) {
    const clientTotal = clients.reduce((sum, row) => sum + num(row.n), 0);
    console.log('\nClient mix (real browser vs scripted)');
    for (const row of clients) {
      const pct = clientTotal ? ((num(row.n) / clientTotal) * 100).toFixed(0) : '0';
      console.log(`  ${pad(row.n, 5)}  ${String(pct).padStart(3)}%  ${row.client}`);
    }
  }

  // --- actually rendered ---------------------------------------------------
  console.log(`\nPages actually read (JS ran, tab visible 5s or scrolled, ${DAYS}d)`);
  if (!renders.length) {
    console.log('  none yet — the beacon only started collecting recently');
  } else {
    const renderTotal = renders.reduce((sum, row) => sum + num(row.n), 0);
    console.log(`  total: ${renderTotal}`);
    for (const row of renders.slice(0, 8)) console.log(`  ${pad(row.n, 4)}  ${row.path}`);
    const byDay = new Map(renderDaily.map((row) => [row.day, num(row.n)]));
    const trend = [...byDay.entries()].slice(-5).map(([day, n]) => `${day.slice(5)}:${n}`).join('  ');
    if (trend) console.log(`  by day: ${trend}`);
  }

  // --- conversion ----------------------------------------------------------
  const shareTotal = shares.reduce((sum, row) => sum + num(row.n), 0);
  console.log(`\nShares created (${DAYS}d): ${shareTotal}`);
  for (const row of shares.slice(0, 7)) console.log(`  ${row.day}  ${pad(row.n, 4)}`);
  if (totals[0]) {
    console.log(`\nLifetime: ${totals[0].files} files, ${totals[0].users} users, ${totals[0].mcp_calls} MCP calls`);
  }

  // --- read on the numbers -------------------------------------------------
  console.log('\nSignals');
  const signals = [];
  const browserShare = clients.length
    ? (num(clients.find((row) => row.client === 'browser')?.n) / clients.reduce((sum, row) => sum + num(row.n), 0)) * 100
    : null;
  if (browserShare !== null && browserShare < 50) {
    signals.push(
      `Only ${browserShare.toFixed(0)}% of page views carry browser-only headers (Sec-Fetch-Mode + Accept-Language) — most of the "traffic" is scripted fetches, so do not read PV growth as audience growth.`
    );
  }
  if (totalViews === 0) {
    signals.push('No visit data in the window — tracking may be broken; check that migration 0017 is applied.');
  } else {
    const searchShare = (searchViews / totalViews) * 100;
    if (searchShare < 5) {
      signals.push(
        `Search drives ${searchShare.toFixed(1)}% of traffic — pages are indexed but not ranking. Priority: backlinks and long-tail content, not more meta tags.`
      );
    } else if (searchShare < 20) {
      signals.push(`Search share is ${searchShare.toFixed(1)}% and growing — keep publishing long-tail guides.`);
    }
    const directShare = (num(referers.find((row) => row.host === '(direct)')?.views) / totalViews) * 100;
    if (directShare > 70) {
      signals.push(`${directShare.toFixed(0)}% direct traffic — likely owner/tooling, not new visitors. Treat as noise when judging growth.`);
    }
    const otherPath = paths.find((row) => row.path === '/other');
    if (otherPath && num(otherPath.views) / totalViews > 0.25) {
      signals.push(
        `/other still absorbs ${((num(otherPath.views) / totalViews) * 100).toFixed(0)}% of views — path normalisation needs another pass.`
      );
    }
    const guides = paths.filter((row) => row.path.startsWith('/guides'));
    if (!guides.length) {
      signals.push('Zero guide traffic: the four long-form guides are not earning any visits yet — they need internal links and external mentions.');
    }
  }
  if (bots.length && !bots.some((row) => row.bot === 'googlebot')) {
    signals.push('No Googlebot hits recorded — Google is not re-crawling; check that the pages are linked and submitted in Search Console.');
  }
  if (!signals.length) signals.push('Metrics look healthy for the window.');
  for (const signal of signals) console.log(`  - ${signal}`);
  console.log('');
}

await main();
