import { getCurrentUser } from '../auth.js';
import { getBenefitUntil } from '../entitlements.js';
import { I18N, resolveLang } from '../i18n.js';
import { renderDocument } from '../ui/render-document.js';
import { renderNav, accountActionHtml } from '../ui/theme.js';

const BASE_URL = 'https://openanthropic.com';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(timestamp, lang) {
  if (!timestamp) return lang === 'zh' ? '未开通' : 'Not active';
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp * 1000));
}

const BENEFITS_CSS = `
.benefits-main { max-width: 760px; margin: 0 auto; padding: clamp(40px, 8vw, 80px) var(--space-5) var(--space-16); }
.benefits-main h1 { font-size: clamp(28px, 5vw, 42px); margin-bottom: var(--space-3); }
.benefits-lead { color: var(--color-text-secondary); font-size: 16px; line-height: 1.7; margin-bottom: var(--space-6); }
.benefits-card { border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); padding: var(--space-6); box-shadow: var(--shadow-card); }
.benefits-until { font-size: 20px; font-weight: 700; margin: var(--space-2) 0 var(--space-2); }
.benefits-expired { color: var(--color-danger); }
.benefits-task-list { display: grid; gap: var(--space-3); margin-top: var(--space-5); }
.benefits-task { display: flex; align-items: center; gap: var(--space-3); padding: 14px 16px; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: var(--color-surface-2); }
.benefits-task-body { min-width: 0; flex: 1; }
.benefits-task-title { font-size: 14.5px; font-weight: 600; margin-bottom: 2px; }
.benefits-task-desc { font-size: 12.5px; color: var(--color-text-tertiary); line-height: 1.5; }
.benefits-task-state { font-size: 12px; font-weight: 700; color: var(--color-accent-strong); white-space: nowrap; }
.benefits-task-state.done { color: var(--color-text-tertiary); }
.benefits-task-link { min-height: 34px; display: inline-flex; align-items: center; padding: 0 12px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-pill); color: var(--color-text); font-size: 12.5px; font-weight: 600; text-decoration: none; white-space: nowrap; }
.benefits-task-link:hover { border-color: var(--color-accent-strong); color: var(--color-accent-strong); }
@media (max-width: 600px) {
  .benefits-card { padding: var(--space-4); }
  .benefits-task { align-items: flex-start; flex-wrap: wrap; }
  .benefits-task-body { flex-basis: calc(100% - 110px); }
  .benefits-task-link, .benefits-task-state { margin-left: auto; }
}
`;

export async function handleBenefitsPage(request, env) {
  const lang = resolveLang(request);
  const t = I18N[lang] || I18N.en;
  const viewer = await getCurrentUser(request, env);
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '',
    `<a class="lang-switch" href="/benefits?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>
      ${accountActionHtml(t, viewer)}`
  );

  let body;
  if (!viewer) {
    body = `<main class="benefits-main">
  <h1>${esc(t.benefitsTitle)}</h1>
  <p class="benefits-lead">${esc(t.benefitsLead)}</p>
  <a class="btn" href="/?auth=register&amp;utm_source=benefits">${esc(t.benefitsSignIn)}</a>
</main>`;
  } else {
    const benefitUntil = await getBenefitUntil(env, viewer.id);
    const grants = await env.DB.prepare(
      'SELECT task FROM benefit_grants WHERE user_id = ?'
    )
      .bind(viewer.id)
      .all()
      .catch(() => ({ results: [] }));
    const done = new Set((grants.results || []).map((row) => row.task));
    const tasks = [
      { key: 'first_publish', days: 14, href: '/', title: t.benefitFirstPublish, desc: t.benefitFirstPublishDesc },
      { key: 'profile', days: 7, href: `/u/${encodeURIComponent(viewer.id)}`, title: t.benefitProfile, desc: t.benefitProfileDesc },
      { key: 'first_site', days: 14, href: '/', title: t.benefitFirstSite, desc: t.benefitFirstSiteDesc },
      { key: 'invite', days: 14, href: '/invite', title: t.benefitInvite, desc: t.benefitInviteDesc },
    ];
    const expired = benefitUntil <= Math.floor(Date.now() / 1000);
    const taskHtml = tasks
      .map((task) => {
        const complete = done.has(task.key);
        return `<div class="benefits-task">
  <div class="benefits-task-body">
    <div class="benefits-task-title">${esc(task.title)}</div>
    <div class="benefits-task-desc">${esc(task.desc)}</div>
  </div>
  <span class="benefits-task-state${complete ? ' done' : ''}">${complete ? esc(t.benefitsDone) : `+${task.days} ${esc(t.benefitsDays)}`}</span>
  ${complete ? '' : `<a class="benefits-task-link" href="${esc(task.href)}">${esc(t.benefitsGo)}</a>`}
</div>`;
      })
      .join('');
    body = `<main class="benefits-main">
  <h1>${esc(t.benefitsTitle)}</h1>
  <p class="benefits-lead">${esc(t.benefitsLead)}</p>
  <div class="benefits-card">
    <p class="benefits-until${expired ? ' benefits-expired' : ''}">${esc(t.benefitsUntil.replace('{date}', formatDate(benefitUntil, lang)))}</p>
    <p class="option-hint">${esc(t.benefitsTasks)}</p>
    <div class="benefits-task-list">${taskHtml}</div>
  </div>
</main>`;
  }

  const html = renderDocument({
    lang,
    title: `${t.benefitsTitle} - Oh My Share`,
    description: t.benefitsLead,
    robots: 'noindex,follow',
    canonical: `${BASE_URL}/benefits`,
    hreflangPath: '/benefits',
    styles: [BENEFITS_CSS],
    nav,
    body,
  });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      Vary: 'Accept-Language, Cookie',
    },
  });
}
