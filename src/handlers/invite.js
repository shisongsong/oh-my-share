import { getCurrentUser } from '../auth.js';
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

const INVITE_CSS = `
.invite-main {
  max-width: 680px;
  margin: 0 auto;
  padding: clamp(40px, 8vw, 80px) var(--space-5) var(--space-16);
}
.invite-main h1 {
  font-size: clamp(28px, 5vw, 42px);
  margin-bottom: var(--space-3);
}
.invite-lead {
  color: var(--color-text-secondary);
  font-size: 16px;
  line-height: 1.7;
  margin-bottom: var(--space-6);
}
.invite-card {
  border: 1px solid var(--color-hairline);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  padding: var(--space-6);
  box-shadow: var(--shadow-card);
}
.invite-card .result-url {
  margin-top: var(--space-3);
}
.invite-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-4);
}
.invite-actions .action-btn {
  flex: 0 1 auto;
}
.invite-count {
  margin-top: var(--space-4);
  font-size: 13px;
  color: var(--color-text-tertiary);
}
@media (max-width: 600px) {
  .invite-card { padding: var(--space-4); }
  .invite-actions .action-btn { flex: 1 1 auto; }
}
`;

function inviteScript(copiedLabel) {
  return `
(function () {
  var input = document.getElementById('inviteLink');
  var copy = document.getElementById('copyInvite');
  var share = document.getElementById('shareInvite');
  if (!input) return;
  var url = input.value;
  function fallback() {
    input.select();
    try { document.execCommand('copy'); } catch (e) {}
  }
  if (copy) copy.addEventListener('click', function () {
    var done = function () {
      copy.textContent = ${JSON.stringify(copiedLabel)};
      copy.classList.add('copied');
      setTimeout(function () {
        copy.textContent = copy.getAttribute('data-label');
        copy.classList.remove('copied');
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () { fallback(); done(); });
    } else { fallback(); done(); }
  });
  if (share) share.addEventListener('click', function () {
    if (navigator.share) {
      navigator.share({ title: document.title, text: document.title, url: url }).catch(function () {});
    } else if (copy) {
      copy.click();
    }
  });
})();
`;
}

export async function handleInvitePage(request, env) {
  const lang = resolveLang(request);
  const t = I18N[lang] || I18N.en;
  const viewer = await getCurrentUser(request, env);
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '',
    `<a class="lang-switch" href="/invite?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>
      ${accountActionHtml(t, viewer)}`
  );

  let body = '';
  let scripts = [];
  if (!viewer) {
    body = `<main class="invite-main">
  <h1>${esc(t.invitePageTitle)}</h1>
  <p class="invite-lead">${esc(t.invitePageLead)}</p>
  <a class="btn" href="/?auth=login&amp;utm_source=invite_page">${esc(t.inviteSignIn)}</a>
</main>`;
  } else {
    const invite = new URL('/', BASE_URL);
    invite.searchParams.set('auth', 'register');
    invite.searchParams.set('ref', viewer.id);
    invite.searchParams.set('utm_source', 'invite');
    invite.searchParams.set('utm_medium', 'invite_page');
    const inviteUrl = invite.toString();
    let invited = 0;
    try {
      const row = await env.DB.prepare(
        `SELECT COUNT(*) AS n FROM referrals
         WHERE inviter_id = ? AND created_at >= ?`
      )
        .bind(viewer.id, Math.floor(Date.now() / 1000) - 30 * 86400)
        .first();
      invited = Number(row?.n) || 0;
    } catch {}
    body = `<main class="invite-main">
  <h1>${esc(t.invitePageTitle)}</h1>
  <p class="invite-lead">${esc(t.invitePageLead)}</p>
  <div class="invite-card">
    <p class="option-hint">${esc(t.inviteHint)}</p>
    <div class="result-url">
      <input id="inviteLink" type="text" readonly value="${esc(inviteUrl)}">
      <button class="action-btn" id="copyInvite" type="button" data-label="${esc(t.copyBtn)}">${esc(t.copyBtn)}</button>
    </div>
    <div class="invite-actions">
      <button class="action-btn primary" id="shareInvite" type="button">${esc(t.shareBtn)}</button>
    </div>
    <p class="invite-count">${esc(t.inviteCount.replace('{n}', String(invited)))}</p>
  </div>
</main>`;
    scripts = [inviteScript(t.copiedBtn)];
  }

  const html = renderDocument({
    lang,
    title: `${t.invitePageTitle} - Oh My Share`,
    description: t.invitePageLead,
    robots: 'noindex,follow',
    canonical: `${BASE_URL}/invite`,
    hreflangPath: '/invite',
    styles: [INVITE_CSS],
    nav,
    body,
    scripts,
  });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      Vary: 'Accept-Language, Cookie',
    },
  });
}
