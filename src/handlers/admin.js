import { I18N, resolveLang } from '../i18n.js';
import { renderNav, accountActionHtml } from '../ui/theme.js';
import { renderDocument } from '../ui/render-document.js';
import { getCurrentUser, isSameOriginRequest } from '../auth.js';
import { getDatabase, json } from '../security.js';
import { escapeHtml } from './gallery.js';
import { notFoundPage } from './seo.js';
import { dismissPending, hideFile, restoreFile } from '../moderation-ops.js';
import { loadTrafficDays, summarizeTraffic } from './traffic-stats.js';
import { loadToolMetrics } from './tool-metrics.js';

// Admin dashboard. Access is granted by the ADMIN_EMAILS secret (comma-separated,
// case-insensitive). There is no password of its own; the only write actions are
// moderation (hide/restore), protected by the admin session and an Origin check.
//
// The security block exists because acting on a Google Search Console
// "deceptive pages" notice used to require a human with D1 access: the operator
// can now paste the URL from the GSC email and take it down in one step, and
// every action is recorded in moderation_log.
const ALLOWED_DAYS = [1, 7, 30, 90];

const CONTENT_PATH_RE = /^\s*(?:https?:\/\/[^/\s]+)?\/(?:view|gallery|post|remix|edit|manage|s)\/([a-z0-9-]+)/i;
const BARE_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/i;
const QUERY_ID_RE = /[?&](?:id|file)=([a-z0-9-]+)/i;

/** Accept a pasted GSC URL, an internal path, or a bare content ID. */
export function parseContentRef(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  const byPath = raw.match(CONTENT_PATH_RE);
  if (byPath) return byPath[1].toLowerCase();
  const byQuery = raw.match(QUERY_ID_RE);
  if (byQuery) return byQuery[1].toLowerCase();
  if (BARE_ID_RE.test(raw)) return raw.toLowerCase();
  return '';
}

const ADMIN_TXT = {
  zh: {
    title: '运营看板',
    loginTitle: '需要管理员登录',
    loginLead: '请先在首页用管理员账号登录，然后刷新本页。',
    homeLink: '返回首页',
    lead: '最近 {days} 天的真实新增，默认隐藏你自己的账号和测试数据。',
    users: '新增用户',
    works: '新增作品',
    anon: '匿名上传',
    published: '已发布',
    views: '浏览量',
    range: '时间范围',
    range1: '24 小时',
    range7: '7 天',
    range30: '30 天',
    range90: '90 天',
    showAll: '显示全部（含内部/测试）',
    hideInternal: '隐藏内部/测试',
    newUsersHeading: '新增用户',
    newWorksHeading: '新增作品',
    topHeading: '本周期浏览最多的作品',
    email: '邮箱',
    registeredAt: '注册时间（北京时间）',
    workCount: '作品数',
    time: '时间',
    work: '作品',
    author: '作者',
    source: '来源',
    sourceHeading: '来源分布',
    sourceMcp: 'MCP',
    sourceApi: 'REST API',
    sourceWeb: '网页',
    sourceA2a: 'A2A',
    sourceUnknown: '未标记',
    sourceNote: '来源从本次 MCP 升级后开始记录；历史数据没有来源标记。',
    status: '状态',
    anonymous: '匿名',
    noUsers: '该时间段没有真实新增用户。',
    noWorks: '该时间段没有真实新增作品。',
    noTop: '该时间段还没有浏览记录。',
    badgePublished: '已发布',
    badgeEncrypted: '加密',
    badgeExpired: '已过期',
    badgeNormal: '普通',
    badgeSite: '目录',
    generatedAt: '生成于',
    note: '管理操作需管理员会话 · 数据来自 D1',
    reportsHeading: '举报队列',
    reporters: '举报人数',
    reason: '原因',
    moderation: '操作',
    restore: '恢复',
    takeDown: '下架',
    noReports: '没有待处理举报。',
    reportedHidden: '已隐藏',
    reportedVisible: '可见',
    securityHeading: '安全与下架',
    securityLead: '粘贴搜索引擎告警邮件里的链接、/view/ 或 /s/ 地址，或直接填内容 ID。下架会立刻返回 451、从广场和 sitemap 移除，并记入操作日志。',
    quickPlaceholder: 'https://openanthropic.com/view/41861a7713',
    reasonPlaceholder: '原因（可选，记入日志）',
    quickHide: '立即下架',
    quickRestore: '恢复',
    takenDownHeading: '已下架内容',
    takenDownAt: '下架时间',
    hiddenReason: '原因',
    actor: '操作者',
    noTakenDown: '当前没有已下架的内容。',
    pendingHeading: '待审核内容',
    pendingLead: '扫描器只标记，不会自动下架。请先预览原页面，再决定下架或忽略。',
    pendingBanner: '有 {n} 个页面被举报但还没下架',
    pendingReviewBanner: '有 {n} 个扫描标记待审核',
    pendingSource: '来源',
    pendingAt: '标记时间',
    pendingReason: '原因',
    noPending: '当前没有待审核内容。',
    preview: '预览',
    dismiss: '忽略',
    openQueue: '查看举报队列',
    flashHidden: '已下架，全站现在返回 451。',
    flashRestored: '已恢复，内容重新可访问。',
    flashDismissed: '已忽略标记，内容保持在线。',
    flashBadRef: '无法识别这个链接或 ID。',
    flashMissing: '找不到这个内容。',
    flashError: '操作失败，请重试。',
    hideBtn: '下架',
    pendingReports: '待处理举报',
    checkGsc: 'GSC 报「欺骗性网页」时：先在这里下架，再去 Search Console → 安全问题 → 申请审核。',
    lastSweepLabel: '最近一次自动巡检：',
    lastSweepNone: '还没有记录（每小时整点运行）',
    trafficHeading: '访问质量',
    trafficLead: '每个 HTML 页面请求按客户端信号归入一类：浏览器特征、疑似脚本、爬虫。浏览器特征只代表请求带了浏览器头，不等于真人；「阅读确认」来自页面里的 JS 信标（停留 5 秒或滚动才发），比请求头更难伪造，但也不是身份证明。',
    trafficTotal: '页面请求',
    trafficReal: '浏览器特征请求',
    trafficInvalid: '无效访问',
    trafficPartial: '待定',
    trafficReads: '阅读确认',
    trafficDay: '日期',
    trafficWeek: '近 7 天合计',
    trafficYesterday: '昨日',
    trafficToday: '今天',
    trafficNote: '含今天（还没过完）。09:00 的巡检把前一天定稿写入快照。无效 = 疑似脚本 + 爬虫 + 自检。',
    trafficSplitNote: '疑似脚本/爬虫/自检明细：',
    trafficNoData: '这个时间段还没有请求数据。',
    trafficRealShare: '浏览器特征占比',
    trafficReadShare: '阅读/浏览器特征',
    trafficRobots: '疑似机器',
    trafficLowReadNote: '某天「阅读/浏览器特征」明显偏低（<10% 且浏览器特征≥50）时标记为疑似机器：带浏览器头的无头请求会把数字抬高，但不会真的渲染页面。',
    toolsHeading: '工具指标',
    toolsLead: '最近 7 天各工作台的真实访问与交互：访问来自浏览器特征请求，机器人是搜索/抓取命中；交互来自用户实际点击工具后的匿名事件，不包含输入内容、token 或文件。',
    toolName: '工具',
    toolViews: '访问',
    toolBots: '爬虫命中',
    toolUses: '使用',
    toolCopies: '复制',
    toolDownloads: '下载',
    toolVerifies: '验签',
    toolUploads: '上传',
    toolActivation: '使用/访问',
    toolNoData: '还没有工具事件数据。匿名事件从本次部署后开始累计。',
    toolsNote: '「使用/访问」高说明访客打开页面后确实操作了工具；访问低但使用高可能来自直接链接。优化前先看趋势，不要把爬虫命中当成人。',

    badgeHeading: '徽章点击',
    badgeActivated: '用户主动点击',
    badgePrefetched: '预取/非激活',
    badgeHint: '只统计 /badge 路由；主动点击来自 Sec-Fetch-User，比 UTM 请求可靠，但仍不是身份证明。',
  },
  en: {
    title: 'Admin',
    loginTitle: 'Admin sign-in required',
    loginLead: 'Sign in with an admin account on the home page, then reload this page.',
    homeLink: 'Back to home',
    lead: 'Real activity in the last {days} day(s). Your own accounts and test rows are hidden by default.',
    users: 'New users',
    works: 'New works',
    anon: 'Anonymous uploads',
    published: 'Published',
    views: 'Views',
    range: 'Range',
    range1: '24 hours',
    range7: '7 days',
    range30: '30 days',
    range90: '90 days',
    showAll: 'Show everything (incl. internal/test)',
    hideInternal: 'Hide internal/test',
    newUsersHeading: 'New users',
    newWorksHeading: 'New works',
    topHeading: 'Most viewed this period',
    email: 'Email',
    registeredAt: 'Registered (UTC+8)',
    workCount: 'Works',
    time: 'Time',
    work: 'Work',
    author: 'Author',
    source: 'Source',
    sourceHeading: 'Traffic sources',
    sourceMcp: 'MCP',
    sourceApi: 'REST API',
    sourceWeb: 'Web',
    sourceA2a: 'A2A',
    sourceUnknown: 'Untagged',
    sourceNote: 'Sources are recorded after the MCP upgrade; older rows have no tag.',
    status: 'Status',
    anonymous: 'Anonymous',
    noUsers: 'No real new users in this period.',
    noWorks: 'No real new works in this period.',
    noTop: 'No views recorded in this period.',
    badgePublished: 'Published',
    badgeEncrypted: 'Encrypted',
    badgeExpired: 'Expired',
    badgeNormal: 'Normal',
    badgeSite: 'Folder',
    generatedAt: 'Generated',
    note: 'Moderation requires an admin session · data from D1',
    reportsHeading: 'Reports',
    reporters: 'Reporters',
    reason: 'Reason',
    moderation: 'Actions',
    restore: 'Restore',
    takeDown: 'Take down',
    noReports: 'No reports pending.',
    reportedHidden: 'Hidden',
    reportedVisible: 'Visible',
    securityHeading: 'Security and takedowns',
    securityLead: 'Paste the link from a search-engine notice, an internal /view/ or /s/ path, or a content ID. A takedown returns 451 immediately, drops the page from the gallery and sitemap, and is written to the audit log.',
    quickPlaceholder: 'https://openanthropic.com/view/41861a7713',
    reasonPlaceholder: 'Reason (optional, logged)',
    quickHide: 'Take down',
    quickRestore: 'Restore',
    takenDownHeading: 'Taken down',
    takenDownAt: 'Taken down at',
    hiddenReason: 'Reason',
    actor: 'By',
    noTakenDown: 'Nothing is currently taken down.',
    pendingBanner: '{n} reported page(s) still visible',
    openQueue: 'Open the report queue',
    pendingHeading: 'Pending review',
    pendingLead: 'The scanner only flags content. Preview the original page before taking it down or dismissing the flag.',
    pendingReviewBanner: '{n} scanner flag(s) waiting for review',
    pendingSource: 'Source',
    pendingAt: 'Flagged',
    pendingReason: 'Reason',
    noPending: 'Nothing is waiting for review.',
    preview: 'Preview',
    dismiss: 'Dismiss',
    flashHidden: 'Taken down. Every surface now returns 451.',
    flashRestored: 'Restored. The page is reachable again.',
    flashDismissed: 'Flag dismissed. The page stays visible.',
    flashBadRef: 'That link or ID was not recognised.',
    flashMissing: 'Content not found.',
    flashError: 'The action failed. Try again.',
    hideBtn: 'Take down',
    pendingReports: 'Pending reports',
    checkGsc: 'On a GSC "deceptive pages" notice: take it down here first, then request a review in Search Console → Security issues.',
    lastSweepLabel: 'Last automatic sweep:',
    lastSweepNone: 'no record yet (runs hourly)',
    trafficHeading: 'Traffic quality',
    trafficLead: 'Every HTML request is bucketed by client signals: browser-shaped, likely script, crawler. Browser-shaped means the request carried browser headers — it is not proof of a human. Confirmed reads come from the in-page JS beacon (5s visible tab or a scroll); they are harder to fake, but still not identity.',
    trafficTotal: 'Requests',
    trafficReal: 'Browser-shaped requests',
    trafficInvalid: 'Invalid traffic',
    trafficPartial: 'Unclear',
    trafficReads: 'Confirmed reads',
    trafficDay: 'Day',
    trafficWeek: 'Last 7 days',
    trafficYesterday: 'Yesterday',
    trafficToday: 'Today',
    trafficNote: 'Includes today (still running). The 09:00 run freezes yesterday into a snapshot. Invalid = likely script + crawler + self-check.',
    trafficSplitNote: 'Split:',
    trafficNoData: 'No request data for this window.',
    trafficRealShare: 'Browser-shaped share',
    trafficReadShare: 'Read/browser-shaped',
    trafficRobots: 'likely bots',
    trafficLowReadNote: 'A day is flagged as likely automated when read/browser-shaped drops below 10% with at least 50 browser-shaped requests: headless clients with browser headers inflate that bucket without rendering a page.',
    toolsHeading: 'Tool metrics',
    toolsLead: 'Last 7 days per workbench: visits from browser-shaped requests, bot hits, and anonymous interaction events fired when someone actually operates a tool. Input, tokens and files are never included.',
    toolName: 'Tool',
    toolViews: 'Visits',
    toolBots: 'Bot hits',
    toolUses: 'Uses',
    toolCopies: 'Copies',
    toolDownloads: 'Downloads',
    toolVerifies: 'Verifies',
    toolUploads: 'Uploads',
    toolActivation: 'Uses/visits',
    toolNoData: 'No tool event data yet. Anonymous events start accumulating after this deploy.',
    toolsNote: 'High uses/visits means visitors actually operated the workbench after opening it; low visits with high uses can come from direct links. Watch trends and never count bot hits as people.',

    badgeHeading: 'Badge clicks',
    badgeActivated: 'User-activated',
    badgePrefetched: 'Prefetch/non-activated',
    badgeHint: 'Only /badge redirects; activated clicks come from Sec-Fetch-User. Better than UTM requests, but still not identity.',
  },
};

const ADMIN_CSS = `
.admin-main { max-width: 1080px; margin: 0 auto; padding: clamp(28px, 5vw, 48px) var(--space-5) var(--space-10); }
.admin-main h1 { font-size: clamp(24px, 3.4vw, 32px); font-weight: 700; letter-spacing: -0.02em; margin-bottom: var(--space-2); }
.admin-lead { color: var(--color-text-secondary); font-size: 14.5px; line-height: 1.6; margin-bottom: var(--space-5); }
.admin-toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: var(--space-6); }
.admin-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.admin-tab { display: inline-flex; align-items: center; min-height: 34px; padding: 0 14px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); font-size: 13px; font-weight: 600; color: var(--color-text-secondary); text-decoration: none; }
.admin-tab:hover { border-color: var(--color-accent-pink); color: var(--color-accent-pink); }
.admin-tab.is-active { border-color: var(--color-accent-pink); color: var(--color-accent-pink); }
.admin-filter { font-size: 13px; color: var(--color-text-tertiary); text-decoration: none; border-bottom: 1px dashed currentColor; }
.admin-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: var(--space-7); }
.admin-card { border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); padding: 16px 18px; }
.admin-card dt { font-size: 12px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-text-tertiary); margin-bottom: 6px; }
.admin-card dd { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; }
.admin-section { margin-bottom: var(--space-8); }
.admin-section h2 { font-size: 16px; font-weight: 700; margin-bottom: var(--space-3); }
.admin-table-wrap { overflow-x: auto; border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); }
.admin-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
.admin-table th, .admin-table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--color-hairline); white-space: nowrap; }
.admin-table th { font-size: 11.5px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-text-tertiary); }
.admin-table tbody tr:last-child td { border-bottom: none; }
.admin-table .cell-work { white-space: normal; min-width: 220px; max-width: 420px; }
.admin-table a { color: var(--color-accent-strong); text-decoration: none; }
.admin-table a:hover { text-decoration: underline; }
.admin-badge { display: inline-block; margin-right: 4px; padding: 2px 8px; border-radius: var(--radius-pill); border: 1px solid var(--color-hairline-strong); font-size: 11.5px; font-weight: 600; color: var(--color-text-secondary); }
.admin-empty { padding: 22px; color: var(--color-text-tertiary); font-size: 13.5px; }
.admin-foot { color: var(--color-text-tertiary); font-size: 12.5px; }
.admin-inline-form { display: inline-flex; gap: 6px; }
.admin-action { min-height: 28px; padding: 0 10px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); background: transparent; color: var(--color-text); font-size: 12px; font-weight: 600; cursor: pointer; }
.admin-action:hover { border-color: var(--color-accent-pink); color: var(--color-accent-pink); }
.admin-action.is-danger { border-color: #c0392b; color: #c0392b; }
.admin-alert { display: flex; flex-wrap: wrap; gap: 10px; align-items: baseline; padding: 12px 16px; margin-bottom: var(--space-5); border: 1px solid #c0392b; border-radius: var(--radius-card); background: rgba(192, 57, 43, 0.06); font-size: 13.5px; }
.admin-alert strong { color: #c0392b; }
.admin-alert a { color: var(--color-accent-strong); }
.admin-flash { padding: 11px 16px; margin-bottom: var(--space-5); border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-card); background: var(--color-surface); font-size: 13.5px; }
.admin-flash.is-bad { border-color: #c0392b; color: #c0392b; }
.admin-card .admin-sub { margin-left: 6px; font-size: 13px; font-weight: 600; color: var(--color-text-tertiary); }
.admin-quick { display: flex; flex-wrap: wrap; gap: 8px; }
.admin-quick input[type="text"] { flex: 1 1 320px; min-height: 38px; padding: 0 12px; font-size: 13.5px; font-family: var(--font-sans); border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); background: var(--color-input); color: var(--color-text); }
.admin-quick input[type="text"]:focus { border-color: var(--color-accent-pink); outline: none; }
.admin-quick button { min-height: 38px; padding: 0 18px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); background: transparent; color: var(--color-text); font-size: 13px; font-weight: 600; cursor: pointer; }
.admin-quick button.is-danger { border-color: #c0392b; color: #c0392b; }
.admin-quick button:hover { border-color: var(--color-accent-pink); color: var(--color-accent-pink); }
`;

export function adminEmails(env) {
  return String(env?.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminUser(user, env) {
  if (!user || !user.email) return false;
  return adminEmails(env).includes(String(user.email).toLowerCase());
}

const TEST_EMAIL_RE = /@test\.(com|org|net)$|@example\.(com|org|net)$|(^|[._+-])(e2e|glama|mcp-test|mcp-agent)([._+-]|@)/i;
const TEST_TITLE_RE = /\be2e|\bplaywright\b|\bglama\b|测试/i;

export function isTestEmail(email) {
  return TEST_EMAIL_RE.test(String(email || ''));
}

export function isTestTitle(title) {
  return TEST_TITLE_RE.test(String(title || ''));
}

function fmtStamp(ts) {
  const unix = Number(ts);
  if (!Number.isFinite(unix) || unix <= 0) return '—';
  return new Date((unix + 8 * 3600) * 1000).toISOString().slice(0, 16).replace('T', ' ');
}

function badgeFor(row, t, now) {
  const out = [];
  if (row.kind === 'site') out.push(t.badgeSite);
  if (row.published_at > 0) out.push(t.badgePublished);
  if (row.encrypted) out.push(t.badgeEncrypted);
  if (row.expires_at > 0 && row.expires_at <= now) out.push(t.badgeExpired);
  if (!out.length) out.push(t.badgeNormal);
  return out.map((label) => `<span class="admin-badge">${escapeHtml(label)}</span>`).join('');
}

const SOURCE_KEYS = ['mcp', 'api', 'web', 'a2a', 'unknown'];

function sourceKey(row) {
  return ['mcp', 'api', 'web', 'a2a'].includes(row.source) ? row.source : 'unknown';
}

function sourceBadge(row, t) {
  const labels = {
    mcp: t.sourceMcp,
    api: t.sourceApi,
    web: t.sourceWeb,
    a2a: t.sourceA2a,
    unknown: t.sourceUnknown,
  };
  const title = row.user_agent ? ` title="${escapeHtml(row.user_agent)}"` : '';
  return `<span class="admin-badge"${title}>${escapeHtml(labels[sourceKey(row)])}</span>`;
}

function renderTable(headers, rows, emptyText) {
  if (!rows.length) return `<div class="admin-empty">${escapeHtml(emptyText)}</div>`;
  return `<div class="admin-table-wrap"><table class="admin-table">
  <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.join('')}</tbody>
</table></div>`;
}

function noStore(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

export async function handleAdminPage(request, env) {
  const url = new URL(request.url);
  const lang = resolveLang(request);
  const t = I18N[lang] || I18N.en;
  const a = ADMIN_TXT[lang] || ADMIN_TXT.en;
  const viewer = await getCurrentUser(request, env);

  const altLang = lang === 'zh' ? 'en' : 'zh';
  const navActions = `<a class="lang-switch" href="/admin?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>${accountActionHtml(t, viewer)}`;

  if (!viewer) {
    return noStore(
      renderDocument({
        lang,
        title: a.loginTitle,
        description: a.loginLead,
        robots: 'noindex,nofollow',
        includeBaseCss: true,
        nav: renderNav(lang, '', navActions),
        body: `<main class="admin-main">
  <h1>${escapeHtml(a.loginTitle)}</h1>
  <p class="admin-lead">${escapeHtml(a.loginLead)}</p>
  <p><a class="admin-tab" href="/">${escapeHtml(a.homeLink)}</a></p>
</main>`,
      }),
      401
    );
  }

  if (!isAdminUser(viewer, env)) {
    return noStore(notFoundPage(lang, viewer), 404);
  }

  const database = getDatabase(env);
  if (!database) {
    return noStore(
      renderDocument({
        lang,
        title: a.title,
        robots: 'noindex,nofollow',
        nav: renderNav(lang, '', navActions),
        body: '<main class="admin-main"><h1>Database not available</h1></main>',
      }),
      500
    );
  }

  const requestedDays = Number(url.searchParams.get('days'));
  const days = ALLOWED_DAYS.includes(requestedDays) ? requestedDays : 7;
  const showAll = url.searchParams.get('all') === '1';
  const since = Math.floor(Date.now() / 1000) - days * 86400;

  const users =
    (
      await database
        .prepare(
          `SELECT id, email, created_at
           FROM users
           WHERE typeof(created_at) = 'integer' AND created_at >= ?
           ORDER BY created_at DESC LIMIT 200`
        )
        .bind(since)
        .all()
    ).results || [];

  const works =
    (
      await database
        .prepare(
          `SELECT f.id, f.kind, f.title, f.filename, f.owner_id, f.created_at, f.published_at,
                  f.expires_at, f.encrypted, f.source, f.user_agent, f.reported_at, u.email
           FROM files f LEFT JOIN users u ON u.id = f.owner_id
           WHERE typeof(f.created_at) = 'integer' AND f.created_at >= ?
           ORDER BY f.created_at DESC LIMIT 300`
        )
        .bind(since)
        .all()
    ).results || [];

  const viewRows =
    (
      await database
        .prepare(
          `SELECT file_id, COUNT(*) AS n
           FROM visits
           WHERE visited_at >= ?
           GROUP BY file_id
           ORDER BY n DESC LIMIT 200`
        )
        .bind(since)
        .all()
    ).results || [];

  const totalViews =
    ((
      await database
        .prepare('SELECT COUNT(*) AS n FROM visits WHERE visited_at >= ?')
        .bind(since)
        .first()
    )?.n) || 0;

  const reports =
    (
      await database
        .prepare(
          `SELECT f.id, f.title, f.filename, f.reported_at, f.report_count, f.published_at, u.email,
                  (SELECT COUNT(DISTINCT r.reporter_hash) FROM reports r WHERE r.file_id = f.id) AS reporters,
                  (SELECT GROUP_CONCAT(DISTINCT r.reason) FROM reports r WHERE r.file_id = f.id) AS reasons
           FROM files f LEFT JOIN users u ON u.id = f.owner_id
           WHERE EXISTS (SELECT 1 FROM reports r WHERE r.file_id = f.id)
           ORDER BY COALESCE(f.reported_at, 0) DESC, f.report_count DESC
           LIMIT 100`
        )
        .all()
    ).results || [];

  // Content currently hidden: the operator's view of takedowns, including the
  // ones the scanner did without asking. The audit log supplies "why" and "who".
  const takenDown =
    (
      await database
        .prepare(
          `SELECT f.id, f.title, f.filename, f.reported_at, f.report_count, u.email,
                  (SELECT m.reason FROM moderation_log m
                    WHERE m.file_id = f.id AND m.action IN ('hide','auto_hide')
                    ORDER BY m.created_at DESC LIMIT 1) AS hide_reason,
                  (SELECT m.actor FROM moderation_log m
                    WHERE m.file_id = f.id AND m.action IN ('hide','auto_hide')
                    ORDER BY m.created_at DESC LIMIT 1) AS hide_actor
             FROM files f LEFT JOIN users u ON u.id = f.owner_id
             WHERE f.reported_at IS NOT NULL
             ORDER BY f.reported_at DESC LIMIT 50`
        )
        .all()
    ).results || [];

  const pending =
    (
      await database
        .prepare(
          `SELECT p.file_id AS id, p.reason, p.source, p.created_at,
                  f.title, f.filename, u.email
             FROM moderation_pending p
             LEFT JOIN files f ON f.id = p.file_id
             LEFT JOIN users u ON u.id = f.owner_id
            ORDER BY p.created_at DESC LIMIT 100`
        )
        .all()
    ).results || [];
  const pendingCount = pending.length;

  const reportQueue =
    ((
      await database
        .prepare(
          `SELECT COUNT(DISTINCT r.file_id) AS n
             FROM reports r JOIN files f ON f.id = r.file_id
            WHERE f.reported_at IS NULL`
        )
        .first()
    )?.n) || 0;

  const autoHidden24h =
    ((
      await database
        .prepare(
          `SELECT COUNT(*) AS n FROM files
            WHERE reported_at IS NOT NULL AND reported_at >= ?`
        )
        .bind(Math.floor(Date.now() / 1000) - 86400)
        .first()
    )?.n) || 0;

  const lastSweep = await database
    .prepare(
      `SELECT created_at, reason FROM moderation_log
        WHERE action = 'sweep_run' ORDER BY id DESC LIMIT 1`
    )
    .first()
    .catch(() => null);

  const trafficDays = await loadTrafficDays(database, 7);
  const trafficWeek = summarizeTraffic(trafficDays);
  const badgeWeek = await database
    .prepare(
      `SELECT COALESCE(SUM(count), 0) AS total,
              COALESCE(SUM(CASE WHEN user_activated = 1 THEN count ELSE 0 END), 0) AS activated,
              COALESCE(SUM(CASE WHEN user_activated = 0 THEN count ELSE 0 END), 0) AS prefetched
       FROM badge_clicks
       WHERE day >= ?`
    )
    .bind(trafficDays[0].day)
    .first()
    .catch(() => null);
  const trafficToday = trafficDays[trafficDays.length - 1];
  const trafficYesterday = trafficDays[trafficDays.length - 2] || trafficToday;
  const toolMetrics = await loadToolMetrics(database, 7);

  const done = url.searchParams.get('done') || '';
  const flashText = {
    hidden: a.flashHidden,
    restored: a.flashRestored,
    dismissed: a.flashDismissed,
    badref: a.flashBadRef,
    missing: a.flashMissing,
    error: a.flashError,
  }[done];
  const flash = flashText
    ? `<div class="admin-flash${['badref', 'missing', 'error'].includes(done) ? ' is-bad' : ''}">${escapeHtml(flashText)}</div>`
    : '';

  const viewMap = new Map(viewRows.map((r) => [r.file_id, Number(r.n) || 0]));  const internalEmails = new Set(adminEmails(env));
  const hidden = (email, title) =>
    internalEmails.has(String(email || '').toLowerCase()) || isTestEmail(email) || isTestTitle(title);

  const usersShown = showAll ? users : users.filter((u) => !hidden(u.email, ''));
  const worksShown = showAll ? works : works.filter((w) => !hidden(w.email, w.title || w.filename));
  const now = Math.floor(Date.now() / 1000);

  const anonCount = worksShown.filter((w) => !w.owner_id).length;
  const publishedCount = worksShown.filter((w) => Number(w.published_at) > 0).length;
  const sourceCounts = Object.fromEntries(SOURCE_KEYS.map((key) => [key, 0]));
  for (const work of worksShown) sourceCounts[sourceKey(work)] += 1;
  const sourceCards = SOURCE_KEYS.map(
    (key) => `<div class="admin-card"><dt>${escapeHtml(a[`source${key[0].toUpperCase()}${key.slice(1)}`] || key)}</dt><dd>${sourceCounts[key]}</dd></div>`
  ).join('');

  const top = worksShown
    .map((w) => ({ ...w, periodViews: viewMap.get(w.id) || 0 }))
    .filter((w) => w.periodViews > 0)
    .sort((x, y) => y.periodViews - x.periodViews)
    .slice(0, 10);

  const filterHref = showAll
    ? `/admin?lang=${lang}&days=${days}`
    : `/admin?lang=${lang}&days=${days}&all=1`;
  const filterLabel = showAll ? a.hideInternal : a.showAll;

  const rangeTabs = ALLOWED_DAYS.map(
    (n) =>
      `<a class="admin-tab${n === days ? ' is-active' : ''}" href="/admin?lang=${lang}&days=${n}${showAll ? '&all=1' : ''}">${escapeHtml(a[`range${n}`])}</a>`
  ).join('');

  // Work counts per owner in one query instead of N+1.
  const counts = new Map();
  if (usersShown.length) {
    const placed = usersShown.map(() => '?').join(',');
    const rows =
      (
        await database
          .prepare(
            `SELECT owner_id, COUNT(*) AS n FROM files
             WHERE owner_id IN (${placed}) GROUP BY owner_id`
          )
          .bind(...usersShown.map((u) => u.id))
          .all()
      ).results || [];
    for (const r of rows) counts.set(r.owner_id, Number(r.n) || 0);
  }

  const userRowsWithCounts = usersShown.map(
    (u) =>
      `<tr><td>${escapeHtml(u.email)}</td><td>${escapeHtml(fmtStamp(u.created_at))}</td><td>${escapeHtml(String(counts.get(u.id) || 0))}</td></tr>`
  );

  const workRows = worksShown.map((w) => {
    const title = w.title || w.filename || w.id;
    const action = Number(w.reported_at) > 0
      ? `<span class="admin-badge">${escapeHtml(a.reportedHidden)}</span>`
      : `<form method="POST" action="/api/admin/content" class="admin-inline-form">
    <input type="hidden" name="target" value="${escapeHtml(w.id)}">
    <input type="hidden" name="action" value="hide">
    <input type="hidden" name="days" value="${days}">
    <input type="hidden" name="lang" value="${lang}">
    <button class="admin-action is-danger" type="submit">${escapeHtml(a.hideBtn)}</button>
  </form>`;
    const href = Number(w.reported_at) > 0
      ? `/admin/preview/${encodeURIComponent(w.id)}`
      : `/view/${encodeURIComponent(w.id)}`;
    return `<tr>
  <td>${escapeHtml(fmtStamp(w.created_at))}</td>
  <td class="cell-work"><a href="${href}" rel="noopener">${escapeHtml(title)}</a></td>
  <td>${escapeHtml(w.email || a.anonymous)}</td>
  <td>${sourceBadge(w, a)}</td>
  <td>${escapeHtml(String(viewMap.get(w.id) || 0))}</td>
  <td>${badgeFor(w, a, now)}</td>
  <td>${action}</td>
</tr>`;
  });

  const takenDownRows = takenDown.map((r) => {
    const title = r.title || r.filename || r.id;
    return `<tr>
  <td class="cell-work"><a href="/admin/preview/${encodeURIComponent(r.id)}" rel="noopener">${escapeHtml(title)}</a></td>
  <td>${escapeHtml(r.email || a.anonymous)}</td>
  <td>${escapeHtml(fmtStamp(r.reported_at))}</td>
  <td class="cell-work">${escapeHtml(r.hide_reason || '—')}</td>
  <td>${escapeHtml(r.hide_actor || '—')}</td>
  <td><form method="POST" action="/api/admin/content" class="admin-inline-form">
    <input type="hidden" name="target" value="${escapeHtml(r.id)}">
    <input type="hidden" name="action" value="restore">
    <input type="hidden" name="days" value="${days}">
    <input type="hidden" name="lang" value="${lang}">
    <button class="admin-action" type="submit">${escapeHtml(a.restore)}</button>
  </form></td>
</tr>`;
  });

  const pendingRows = pending.map((r) => {
    const title = r.title || r.filename || r.id;
    return `<tr>
  <td class="cell-work"><a href="/admin/preview/${encodeURIComponent(r.id)}" rel="noopener">${escapeHtml(title)}</a></td>
  <td>${escapeHtml(r.email || a.anonymous)}</td>
  <td class="cell-work">${escapeHtml(r.reason || '—')}</td>
  <td>${escapeHtml(r.source || '—')}</td>
  <td>${escapeHtml(fmtStamp(r.created_at))}</td>
  <td><a class="admin-action" href="/admin/preview/${encodeURIComponent(r.id)}" target="_blank" rel="noopener">${escapeHtml(a.preview)}</a>
  <form method="POST" action="/api/admin/content" class="admin-inline-form">
    <input type="hidden" name="target" value="${escapeHtml(r.id)}">
    <input type="hidden" name="action" value="hide">
    <input type="hidden" name="days" value="${days}">
    <input type="hidden" name="lang" value="${lang}">
    <button class="admin-action is-danger" type="submit">${escapeHtml(a.takeDown)}</button>
  </form>
  <form method="POST" action="/api/admin/content" class="admin-inline-form">
    <input type="hidden" name="target" value="${escapeHtml(r.id)}">
    <input type="hidden" name="action" value="dismiss">
    <input type="hidden" name="days" value="${days}">
    <input type="hidden" name="lang" value="${lang}">
    <button class="admin-action" type="submit">${escapeHtml(a.dismiss)}</button>
  </form></td>
</tr>`;
  });

  const topRows = top.map((w) => {
    const title = w.title || w.filename || w.id;
    return `<tr>
  <td>${escapeHtml(String(w.periodViews))}</td>
  <td class="cell-work"><a href="/view/${encodeURIComponent(w.id)}" rel="noopener">${escapeHtml(title)}</a></td>
  <td>${escapeHtml(w.email || a.anonymous)}</td>
  <td>${sourceBadge(w, a)}</td>
  <td>${escapeHtml(fmtStamp(w.created_at))}</td>
</tr>`;
  });

  // "Real" only means the request carried browser headers; a headless client
  // sends those too. The read beacon is the honest denominator, so a day whose
  // read rate collapses is flagged instead of being read as audience growth.
  const trafficRows = trafficDays
    .filter((row) => row.total > 0)
    .slice()
    .reverse()
    .map((row) => {
      const invalid = row.scripted + row.crawler + row.selfcheck;
      const pct = row.total ? Math.round((row.real / row.total) * 1000) / 10 : 0;
      const readRate = row.real ? Math.round((row.reads / row.real) * 100) : 0;
      const suspicious = row.real >= 50 && readRate < 10;
      return `<tr>
  <td>${escapeHtml(row.day)}</td>
  <td>${row.total}</td>
  <td>${row.real}</td>
  <td>${row.partial}</td>
  <td>${invalid}</td>
  <td>${row.reads}</td>
  <td>${readRate}%${suspicious ? ` <span class="admin-badge">${escapeHtml(a.trafficRobots)}</span>` : ''}</td>
  <td>${pct}%</td>
</tr>`;
    });

  const toolRows = toolMetrics.map((tool) => {
    const uses = tool.use || 0;
    const activation = tool.views ? Math.round((uses / tool.views) * 100) : 0;
    return `<tr>
  <td class="cell-work"><a href="/tools/${escapeHtml(tool.slug)}" rel="noopener">${escapeHtml(tool.name)}</a></td>
  <td>${tool.views}</td>
  <td>${tool.bots}</td>
  <td>${uses}</td>
  <td>${tool.copy}</td>
  <td>${tool.download}</td>
  <td>${tool.verify}</td>
  <td>${tool.upload}</td>
  <td>${activation}%</td>
</tr>`;
  });
  const toolsSection = `<section class="admin-section" id="tools">
    <h2>${escapeHtml(a.toolsHeading)}</h2>
    <p class="admin-lead">${escapeHtml(a.toolsLead)}</p>
    ${renderTable([a.toolName || '', a.toolViews, a.toolBots, a.toolUses, a.toolCopies, a.toolDownloads, a.toolVerifies, a.toolUploads, a.toolActivation], toolRows, a.toolNoData)}
    <p class="admin-foot">${escapeHtml(a.toolsNote)}</p>
  </section>`;
  const reportRows = reports.map((r) => {
    const title = r.title || r.filename || r.id;
    const hiddenState = Number(r.reported_at) > 0 ? a.reportedHidden : a.reportedVisible;
    return `<tr>
  <td class="cell-work"><a href="/admin/preview/${encodeURIComponent(r.id)}" rel="noopener">${escapeHtml(title)}</a></td>
  <td>${escapeHtml(r.email || a.anonymous)}</td>
  <td>${escapeHtml(String(r.reporters || 0))}</td>
  <td>${escapeHtml(r.reasons || '')}</td>
  <td>${escapeHtml(hiddenState)}</td>
  <td><form method="POST" action="/api/admin/reports" class="admin-inline-form">
    <input type="hidden" name="id" value="${escapeHtml(r.id)}">
    <input type="hidden" name="days" value="${days}">
    <input type="hidden" name="lang" value="${lang}">
    <button class="admin-action" type="submit" name="action" value="restore">${escapeHtml(a.restore)}</button>
    <button class="admin-action" type="submit" name="action" value="hide">${escapeHtml(a.takeDown)}</button>
  </form></td>
</tr>`;
  });

  const lead = a.lead.replace('{days}', String(days));
  const securityForm = `<form method="POST" action="/api/admin/content" class="admin-quick">
    <input type="text" name="target" placeholder="${escapeHtml(a.quickPlaceholder)}" maxlength="300" required>
    <input type="text" name="reason" placeholder="${escapeHtml(a.reasonPlaceholder)}" maxlength="200">
    <input type="hidden" name="days" value="${days}">
    <input type="hidden" name="lang" value="${lang}">
    <button class="is-danger" type="submit" name="action" value="hide">${escapeHtml(a.quickHide)}</button>
    <button type="submit" name="action" value="restore">${escapeHtml(a.quickRestore)}</button>
  </form>`;

  const alerts = [];
  if (reportQueue > 0) {
    alerts.push(
      `<div class="admin-alert"><strong>${escapeHtml(a.pendingBanner.replace('{n}', String(reportQueue)))}</strong><a href="#reports">${escapeHtml(a.openQueue)}</a></div>`
    );
  }
  if (pendingCount > 0) {
    alerts.push(
      `<div class="admin-alert"><strong>${escapeHtml(a.pendingReviewBanner.replace('{n}', String(pendingCount)))}</strong><a href="#pending">${escapeHtml(a.pendingHeading)}</a></div>`
    );
  }

  const body = `<main class="admin-main">
  <h1>${escapeHtml(a.title)}</h1>
  <p class="admin-lead">${escapeHtml(lead)}</p>
  ${flash}
  ${alerts.join('')}
  <div class="admin-toolbar">
    <div class="admin-tabs">${rangeTabs}</div>
    <a class="admin-filter" href="${filterHref}">${escapeHtml(filterLabel)}</a>
  </div>
  <dl class="admin-cards">
    <div class="admin-card"><dt>${escapeHtml(a.users)}</dt><dd>${usersShown.length}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.works)}</dt><dd>${worksShown.length}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.anon)}</dt><dd>${anonCount}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.published)}</dt><dd>${publishedCount}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.views)}</dt><dd>${totalViews}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.pendingReports)}</dt><dd>${reportQueue}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.pendingHeading)}</dt><dd>${pendingCount}</dd></div>
    <div class="admin-card"><dt>${escapeHtml(a.reportedHidden)}</dt><dd>${takenDown.length}</dd></div>
  </dl>
  <section class="admin-section" id="traffic">
    <h2>${escapeHtml(a.trafficHeading)}</h2>
    <p class="admin-lead">${escapeHtml(a.trafficLead)}</p>
    <dl class="admin-cards">
      <div class="admin-card"><dt>${escapeHtml(a.trafficWeek)} · ${escapeHtml(a.trafficTotal)}</dt><dd>${trafficWeek.total}</dd></div>
      <div class="admin-card"><dt>${escapeHtml(a.trafficWeek)} · ${escapeHtml(a.trafficReal)}</dt><dd>${trafficWeek.real}<span class="admin-sub">${trafficWeek.realPct}%</span></dd></div>
      <div class="admin-card"><dt>${escapeHtml(a.trafficWeek)} · ${escapeHtml(a.trafficInvalid)}</dt><dd>${trafficWeek.invalid}<span class="admin-sub">${trafficWeek.invalidPct}%</span></dd></div>
      <div class="admin-card"><dt>${escapeHtml(a.trafficWeek)} · ${escapeHtml(a.trafficReads)}</dt><dd>${trafficWeek.reads}<span class="admin-sub">${trafficWeek.readOfRealPct}%</span></dd></div>
      <div class="admin-card"><dt>${escapeHtml(a.badgeHeading)} · ${escapeHtml(a.badgeActivated)}</dt><dd>${Number(badgeWeek?.activated) || 0}</dd></div>
      <div class="admin-card"><dt>${escapeHtml(a.badgeHeading)} · ${escapeHtml(a.badgePrefetched)}</dt><dd>${Number(badgeWeek?.prefetched) || 0}</dd></div>
    </dl>
    <p class="admin-foot">${escapeHtml(a.trafficYesterday)} ${escapeHtml(trafficYesterday.day)} · ${escapeHtml(a.trafficTotal)} ${trafficYesterday.total} · ${escapeHtml(a.trafficReal)} ${trafficYesterday.real} · ${escapeHtml(a.trafficInvalid)} ${trafficYesterday.scripted + trafficYesterday.crawler + trafficYesterday.selfcheck} · ${escapeHtml(a.trafficReads)} ${trafficYesterday.reads}</p>
    <p class="admin-foot">${escapeHtml(a.trafficSplitNote)} ${escapeHtml(a.trafficPartial)} ${trafficWeek.partial} · ${escapeHtml(a.trafficInvalid)} = ${trafficWeek.scripted} + ${trafficWeek.crawler} + ${trafficWeek.selfcheck}</p>
    ${renderTable(
      [a.trafficDay, a.trafficTotal, a.trafficReal, a.trafficPartial, a.trafficInvalid, a.trafficReads, a.trafficReadShare, a.trafficRealShare],
      trafficRows,
      a.trafficNoData
    )}
    <p class="admin-foot">${escapeHtml(a.badgeHint)}</p>
    <p class="admin-foot">${escapeHtml(a.trafficNote)}</p>
    <p class="admin-foot">${escapeHtml(a.trafficLowReadNote)}</p>
  </section>
  ${toolsSection}
  <section class="admin-section" id="security">
    <h2>${escapeHtml(a.securityHeading)}</h2>
    <p class="admin-lead">${escapeHtml(a.securityLead)}</p>
    ${securityForm}
    <p class="admin-foot">${escapeHtml(a.lastSweepLabel)} ${escapeHtml(lastSweep ? `${fmtStamp(lastSweep.created_at)}（${lastSweep.reason}）` : a.lastSweepNone)}</p>
    <p class="admin-foot">${escapeHtml(a.checkGsc)}</p>
    <h2 style="margin-top: var(--space-6)">${escapeHtml(a.takenDownHeading)}</h2>
    ${renderTable(
      [a.work, a.author, a.takenDownAt, a.hiddenReason, a.actor, a.moderation],
      takenDownRows,
      a.noTakenDown
    )}
  </section>
  <section class="admin-section">
    <h2>${escapeHtml(a.sourceHeading)}</h2>
    <dl class="admin-cards">${sourceCards}</dl>
    <p class="admin-foot">${escapeHtml(a.sourceNote)}</p>
  </section>
  <section class="admin-section">
    <h2>${escapeHtml(a.newUsersHeading)}</h2>
    ${renderTable([a.email, a.registeredAt, a.workCount], userRowsWithCounts, a.noUsers)}
  </section>
  <section class="admin-section">
    <h2>${escapeHtml(a.newWorksHeading)}</h2>
    ${renderTable([a.time, a.work, a.author, a.source, a.views, a.status, a.moderation], workRows, a.noWorks)}
  </section>
  <section class="admin-section" id="pending">
    <h2>${escapeHtml(a.pendingHeading)}</h2>
    <p class="admin-lead">${escapeHtml(a.pendingLead)}</p>
    ${renderTable(
      [a.work, a.author, a.pendingReason, a.pendingSource, a.pendingAt, a.moderation],
      pendingRows,
      a.noPending
    )}
  </section>
  <section class="admin-section" id="reports">
    <h2>${escapeHtml(a.reportsHeading)}</h2>
    ${renderTable([a.work, a.author, a.reporters, a.reason, a.status, a.moderation], reportRows, a.noReports)}
  </section>
  <section class="admin-section">
    <h2>${escapeHtml(a.topHeading)}</h2>
    ${renderTable([a.views, a.work, a.author, a.source, a.time], topRows, a.noTop)}
  </section>
  <p class="admin-foot">${escapeHtml(a.generatedAt)} ${escapeHtml(fmtStamp(now))} (UTC+8) · ${escapeHtml(a.note)}</p>
</main>`;

  return noStore(
    renderDocument({
      lang,
      title: a.title,
      description: a.lead,
      robots: 'noindex,nofollow',
      nav: renderNav(lang, '', navActions),
      styles: [ADMIN_CSS],
      body,
      footer: false,
    })
  );
}


export async function handleAdminReportAction(request, env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const viewer = await getCurrentUser(request, env);
  if (!viewer || !isAdminUser(viewer, env)) {
    return json({ error: 'Not found' }, 404);
  }
  if (!isSameOriginRequest(request)) {
    return json({ error: 'Invalid origin' }, 403);
  }

  const database = getDatabase(env);
  if (!database) return json({ error: 'Database unavailable' }, 503);

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Invalid form data' }, 400);
  }

  const id = String(form.get('id') || '');
  const action = String(form.get('action') || '');
  const lang = form.get('lang') === 'zh' ? 'zh' : 'en';
  const days = [1, 7, 30, 90].includes(Number(form.get('days'))) ? Number(form.get('days')) : 7;

  if (!/^[a-z0-9-]+$/i.test(id)) {
    return json({ error: 'Invalid content ID' }, 400);
  }

  if (action === 'restore') {
    await restoreFile(env, id, { actor: viewer.email, reason: 'admin report queue' });
  } else if (action === 'hide') {
    await hideFile(env, id, { actor: viewer.email, reason: 'admin report queue' });
  } else {
    return json({ error: 'Unknown action' }, 400);
  }

  return new Response(null, {
    status: 303,
    headers: {
      Location: `/admin?lang=${lang}&days=${days}&done=${action === 'restore' ? 'restored' : 'hidden'}#reports`,
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Unified takedown/restore used by the "quick takedown" box and by the per-row
 * buttons. Accepts a pasted GSC URL, an internal path, or a content ID, so the
 * operator never needs database access or a redeploy to act on a notice.
 */
export async function handleAdminContentAction(request, env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const viewer = await getCurrentUser(request, env);
  if (!viewer || !isAdminUser(viewer, env)) {
    return json({ error: 'Not found' }, 404);
  }
  if (!isSameOriginRequest(request)) {
    return json({ error: 'Invalid origin' }, 403);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Invalid form data' }, 400);
  }

  const lang = form.get('lang') === 'zh' ? 'zh' : 'en';
  const days = ALLOWED_DAYS.includes(Number(form.get('days'))) ? Number(form.get('days')) : 7;
  const action = String(form.get('action') || '').toLowerCase();
  const reason = String(form.get('reason') || '').slice(0, 200);
  const target = String(form.get('target') || '');
  const id = parseContentRef(target);

  const redirect = (done) =>
    new Response(null, {
      status: 303,
      headers: {
        Location: `/admin?lang=${lang}&days=${days}&done=${done}#security`,
        'Cache-Control': 'no-store',
      },
    });

  if (!id) return redirect('badref');

  if (action === 'hide') {
    const result = await hideFile(env, id, {
      actor: viewer.email,
      reason: reason || `manual takedown of ${target.slice(0, 120)}`,
    });
    return redirect(result.ok ? 'hidden' : result.error === 'Content not found' ? 'missing' : 'error');
  }

  if (action === 'restore') {
    const result = await restoreFile(env, id, {
      actor: viewer.email,
      reason: reason || `manual restore of ${target.slice(0, 120)}`,
    });
    return redirect(result.ok ? 'restored' : result.error === 'Content not found' ? 'missing' : 'error');
  }

  if (action === 'dismiss') {
    const result = await dismissPending(env, id, {
      actor: viewer.email,
      reason: reason || `dismissed scanner flag of ${target.slice(0, 120)}`,
    });
    return redirect(result.ok ? 'dismissed' : result.error === 'Pending item not found' ? 'missing' : 'error');
  }

  return json({ error: 'Unknown action' }, 400);
}


export async function handleAdminPreview(request, env, id) {
  if (!/^[a-z0-9-]+$/i.test(id || '')) {
    return new Response('Invalid content ID', { status: 400 });
  }
  const viewer = await getCurrentUser(request, env);
  if (!viewer || !isAdminUser(viewer, env)) {
    return new Response('Not Found', { status: 404 });
  }
  const safeId = encodeURIComponent(id);
  return new Response(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Admin preview</title>
<style>html,body{margin:0;height:100%;background:#171410}iframe{width:100%;height:100vh;border:0;display:block}</style>
</head><body><iframe src="/view/${safeId}?preview=1" sandbox="allow-scripts allow-forms allow-popups" referrerpolicy="no-referrer"></iframe></body>
</html>`, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
