import { CONFIG } from '../config.js';
import { renderNav, renderFooter } from '../ui/theme.js';
import { renderDocument } from '../ui/render-document.js';
import { resolveLang } from '../i18n.js';
import { parseEncryptionMetadata } from '../encryption.js';
import { getCurrentUser } from '../auth.js';
import { isAdminUser } from './admin.js';
import { renderEncryptedViewer } from '../ui/viewer.js';
import {
  hashIp,
  hashPagePassword,
  passwordCookieValue,
  timingSafeEqual,
  verifyPagePassword,
} from '../crypto.js';
import {
  checkRateLimit,
  getBucket,
  getClientIp,
  getDatabase,
} from '../security.js';

function validId(id) {
  return Boolean(id) && /^[a-z0-9-]+$/i.test(id);
}

export async function enforceViewRateLimit(request, env) {
  const limit = await checkRateLimit(
    env,
    getClientIp(request),
    'view-h',
    CONFIG.RATE_VIEW_PER_HOUR,
    3600
  );
  return limit.allowed ? null : new Response('Too many requests', {
    status: 429,
    headers: { 'Retry-After': String(limit.retryAfter) },
  });
}

async function getFileRecord(env, id) {
  const database = getDatabase(env);
  if (!database) return null;
  return database
    .prepare(
      `SELECT id, kind, encrypted, encryption_version, encryption_metadata,
              title, description, tags, created_at, owner_id,
              edit_token, password_hash, expires_at, updated_at,
              reported_at
       FROM files
       WHERE id = ?`
    )
    .bind(id)
    .first();
}

function isExpired(record) {
  if (!record || !record.expires_at) return false;
  return Math.floor(Date.now() / 1000) > record.expires_at;
}

export async function recordVisit(env, id, request) {
  try {
    const ip = getClientIp(request);
    const ipHash = await hashIp(ip);
    const userAgent = request.headers.get('User-Agent') || '';
    const country = request.headers.get('CF-IPCountry') || '';
    const now = Math.floor(Date.now() / 1000);
    const database = getDatabase(env);
    await database
      .prepare(
        `INSERT INTO visits (file_id, ip_hash, user_agent, country, visited_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(id, ipHash, userAgent.slice(0, 500), country, now)
      .run();
  } catch (e) {
    console.error('Stats recording failed:', e);
  }
}

const GATE_CSS = `
.gate-page {
  min-height: calc(100vh - var(--nav-height, 64px) - 240px);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  color: var(--color-text);
  padding: var(--space-5);
}
.gate-box {
  background: var(--color-surface);
  border: 1px solid var(--color-hairline);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
  padding: var(--space-8);
  max-width: 400px;
  width: 100%;
  text-align: center;
}
.gate-box h2 {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: var(--space-5);
}
.gate-box input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--color-hairline-strong);
  border-radius: var(--radius-md);
  background: var(--color-input);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: 15px;
  margin-bottom: var(--space-3);
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-fast) ease;
}
.gate-box input:focus {
  outline: none;
  border-color: var(--color-accent-pink);
  box-shadow: var(--shadow-glow);
}
.gate-box button {
  width: 100%;
  min-height: 44px;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--gradient-primary);
  color: #fff;
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-btn);
  transition: filter var(--duration-fast) ease, transform var(--duration-fast) ease;
}
.gate-box button:hover { filter: brightness(1.05); transform: translateY(-1px); }
.gate-box button:active { transform: translateY(0) scale(0.985); }
.gate-error {
  color: var(--error);
  margin-bottom: var(--space-3);
  font-size: 13.5px;
}
.gate-desc {
  color: var(--color-text-secondary);
  font-size: 14.5px;
  line-height: 1.6;
}
.gate-link {
  display: inline-block;
  margin-top: var(--space-5);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-link);
}
`;

// Standard site chrome for gate pages so every page carries the same nav
// bar and footer links.
function gateChrome(lang) {
  const other = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '',
    `<a class="lang-switch" href="?lang=${other}">${other === 'zh' ? '中文' : 'EN'}</a>
     <a class="account-button" href="/">${lang === 'zh' ? '回到应用' : 'Back to app'}</a>`
  );
  return { nav, footer: renderFooter(lang) };
}

function renderPasswordPage(id, lang, error) {
  const messages = {
    zh: {
      title: '需要密码',
      placeholder: '请输入密码',
      submit: '验证',
      error: '密码错误',
      back: '返回',
    },
    en: {
      title: 'Password Required',
      placeholder: 'Enter password',
      submit: 'Verify',
      error: 'Incorrect password',
      back: 'Back',
    },
  };
  const t = messages[lang] || messages.en;
  const { nav, footer } = gateChrome(lang);
  return renderDocument({
    lang,
    title: t.title,
    styles: [GATE_CSS],
    nav,
    body: `<div class="gate-page">
  <div class="gate-box">
    <h2>${t.title}</h2>
    ${error ? `<p class="gate-error">${t.error}</p>` : ''}
    <form method="POST" action="/api/verify-password/${id}">
      <input type="password" name="password" placeholder="${t.placeholder}" autofocus required>
      <button type="submit">${t.submit}</button>
    </form>
  </div>
</div>`,
    footer,
  });
}

export function renderExpiredPage(lang) {
  const messages = {
    zh: { title: '内容已过期', desc: '此分享内容已超过有效期，无法访问。', home: '返回首页' },
    en: { title: 'Content Expired', desc: 'This shared content has expired and is no longer accessible.', home: 'Back to Home' },
  };
  const t = messages[lang] || messages.en;
  const { nav, footer } = gateChrome(lang);
  return renderDocument({
    lang,
    title: t.title,
    styles: [GATE_CSS],
    nav,
    body: `<div class="gate-page">
  <div class="gate-box">
    <h2>${t.title}</h2>
    <p class="gate-desc">${t.desc}</p>
    <a class="gate-link" href="/">${t.home}</a>
  </div>
</div>`,
    footer,
  });
}

export function renderReportedPage(lang) {
  const messages = {
    zh: {
      title: '内容已下架',
      desc: '该内容因收到举报已暂时下架，正在人工审核。',
      appeal: '如果你是内容所有者且认为这是误判，请发送邮件至 1400875096@qq.com 申诉（请附内容 ID）。',
      home: '返回首页',
      report: '举报其他内容',
    },
    en: {
      title: 'Content Removed',
      desc: 'This content has been taken down after receiving a report and is under manual review.',
      appeal: 'If you are the content owner and believe this is a mistake, email 1400875096@qq.com to appeal (please include the content ID).',
      home: 'Back to Home',
      report: 'Report other content',
    },
  };
  const t = messages[lang] || messages.en;
  const { nav, footer } = gateChrome(lang);
  return renderDocument({
    lang,
    title: t.title,
    styles: [GATE_CSS],
    nav,
    body: `<div class="gate-page">
  <div class="gate-box">
    <h2>${t.title}</h2>
    <p class="gate-desc">${t.desc}</p>
    <p class="gate-desc">${t.appeal}</p>
    <a class="gate-link" href="/">${t.home}</a>
    <a class="gate-link" href="/abuse">${t.report}</a>
  </div>
</div>`,
    footer,
  });
}

function badgeHtml(lang) {
  const hint = lang === 'zh' ? '登录去角标' : 'Sign up';
  const fullHint = lang === 'zh'
    ? '注册后上传可去掉角标'
    : 'Sign up to upload without this badge';
  return `<div style="position:fixed;bottom:14px;right:14px;z-index:2147483647;display:inline-flex;align-items:center;height:38px;padding:0 4px 0 11px;border:1px solid rgba(28,26,23,.16);border-radius:999px;background:rgba(251,247,238,.92);color:#38342c;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;font-size:13px;line-height:1;white-space:nowrap;box-shadow:0 2px 10px rgba(28,26,23,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:auto;">
  <a href="/badge?placement=shared" target="_blank" rel="noopener" aria-label="Made with Oh My Share" style="display:inline-flex;align-items:center;gap:6px;padding:0 9px 0 0;color:inherit;text-decoration:none;">
    <span aria-hidden="true" style="width:15px;height:15px;color:#a34d2c;flex:none;display:block;"><svg viewBox="0 0 24 24" fill="none" style="width:100%;height:100%;display:block;"><path d="M5 4.5h9L19 9v10.5H5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 4.5V9h5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span>
    <span style="font-size:12.5px;color:#524d43;">Made with <b style="font-weight:600;color:#2c2820;">Oh My Share</b></span>
  </a>
  <span aria-hidden="true" style="width:1px;height:14px;background:rgba(28,26,23,.16);flex:none;"></span>
  <a href="/badge?placement=shared_signup&amp;auth=register" target="_blank" rel="noopener" title="${fullHint}" style="display:inline-flex;align-items:center;min-height:30px;padding:0 10px 0 11px;color:#6a6357;font-size:12.5px;text-decoration:none;">${hint}</a>
</div>`;
}

function injectBadge(html, lang) {
  const badge = badgeHtml(lang);
  if (/<\/body\s*>/i.test(html)) {
    return html.replace(/<\/body\s*>/i, `${badge}</body>`);
  }
  return html + badge;
}

function escMeta(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Link previews (Slack/X/Discord/WeChat) read og/twitter tags from the shared
// page. Most uploaded HTML ships without them, so we inject a block unless the
// author already defined og:title.
// Shared links are pasted into chat apps far more than they are crawled, so
// the preview block matters: without og:description Slack/X/WeChat render a
// bare title. Fall back to the page's own visible text before giving up.
function excerptFromHtml(html, limit = 140) {
  const text = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  return text.slice(0, limit);
}

function buildSocialMeta({ id, title, description, origin, html }) {
  const effectiveTitle = (title || '').trim() || 'Shared on Oh My Share';
  const effectiveDesc = ((description || '').trim() || excerptFromHtml(html)).slice(0, 200);
  const url = `${origin}/view/${id}`;
  const image = `${origin}/og-image.png`;
  const lines = [
    `<meta property="og:site_name" content="Oh My Share">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${escMeta(url)}">`,
    `<meta property="og:title" content="${escMeta(effectiveTitle)}">`,
  ];
  if (effectiveDesc) {
    lines.push(
      `<meta property="og:description" content="${escMeta(effectiveDesc)}">`,
      `<meta name="twitter:description" content="${escMeta(effectiveDesc)}">`
    );
  }
  lines.push(
    `<meta property="og:image" content="${escMeta(image)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escMeta(effectiveTitle)}">`,
    `<meta name="twitter:image" content="${escMeta(image)}">`
  );
  return lines.join('\n');
}

function injectSocialMeta(html, meta) {
  if (/\bproperty\s*=\s*["']og:/i.test(html)) return html;
  if (/<\/head\s*>/i.test(html)) return html.replace(/<\/head\s*>/i, `${meta}</head>`);
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head([^>]*)>/i, `<head$1>${meta}`);
  return `${meta}\n${html}`;
}

export async function handleView(request, env) {
  const limited = await enforceViewRateLimit(request, env);
  if (limited) return limited;

  const url = new URL(request.url);
  const id = url.pathname.slice('/view/'.length);
  if (!validId(id)) return new Response('Invalid ID', { status: 400 });

  const lang = resolveLang(request);
  const record = await getFileRecord(env, id);
  if (!record) return new Response('Not Found', { status: 404 });

  // 被举报内容:451 已下架(可申诉)。管理员可使用 ?preview=1 查看原页面。
  const adminPreview = url.searchParams.get('preview') === '1';
  if (record.reported_at) {
    const viewer = adminPreview ? await getCurrentUser(request, env) : null;
    if (!viewer || !isAdminUser(viewer, env)) {
      return new Response(renderReportedPage(lang), {
        status: 451,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Referrer-Policy': 'no-referrer',
          'Cache-Control': 'no-store',
        },
      });
    }
  }

  // 检查是否过期
  if (isExpired(record)) {
    return new Response(renderExpiredPage(lang), {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }

  // 静态目录分享使用 /s/<id>/，确保相对路径资源能正确解析。
  if (record.kind === 'site') {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${url.origin}/s/${id}/`,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Robots-Tag': 'noindex',
      },
    });
  }

  // 检查是否需要密码
  if (record.password_hash && !adminPreview) {
    const cookie = request.headers.get('Cookie') || '';
    const match = cookie.match(new RegExp(`osh_pwd_${id}=([A-Za-z0-9_-]+)`));
    if (!match) {
      return new Response(renderPasswordPage(id, lang, false), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Referrer-Policy': 'no-referrer',
          'Cache-Control': 'no-store',
        },
      });
    }
    const providedHash = match[1];
    const expectedCookie = await passwordCookieValue(record.password_hash);
    const validCookie =
      timingSafeEqual(providedHash, expectedCookie) ||
      timingSafeEqual(providedHash, record.password_hash);
    if (!validCookie) {
      return new Response(renderPasswordPage(id, lang, true), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Referrer-Policy': 'no-referrer',
          'Cache-Control': 'no-store',
        },
      });
    }
  }

  // 加密内容
  if (record && Number(record.encrypted) === 1) {
    if (!adminPreview) await recordVisit(env, id, request);
    const metadata = parseEncryptionMetadata(record.encryption_metadata);
    if (!metadata || Number(record.encryption_version) !== metadata.version) {
      return new Response('Invalid encryption metadata', { status: 500 });
    }
    return new Response(renderEncryptedViewer(id, metadata, {
      title: record.title || '',
      description: record.description || '',
      origin: url.origin,
    }, lang), {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Surrogate-Control': 'no-store',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-src 'self'; base-uri 'none'; form-action 'none'",
        'X-Robots-Tag': 'noindex',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }

  // 普通内容
  const object = await getBucket(env).get(id);
  if (!object) return new Response('Not Found', { status: 404 });

  // Anonymous shares carry the badge; any signed-in owner uploads without it.
  // The badge state is folded into the ETag so 304 revalidation stays correct.
  const showBadge = !record.owner_id;

  const updatedAt = (record?.updated_at || 0) * 1000;
  const etag = `"${id}-${record?.updated_at || 0}${showBadge ? '-b' : ''}"`;
  const lastModified = new Date(updatedAt).toUTCString();

  // Revalidate: strong/weak ETag echo (Cloudflare may downgrade strong → weak)
  const inboundEtag = (request.headers.get('if-none-match') || '').replace(/^W\//, '');
  const ifModifiedSince = Date.parse(request.headers.get('if-modified-since') || '');
  const notModified =
    (inboundEtag && inboundEtag === etag) ||
    (!inboundEtag && ifModifiedSince && ifModifiedSince >= updatedAt);
  if (notModified) {
    return new Response(null, {
      status: 304,
      headers: {
        ETag: etag,
        'Last-Modified': lastModified,
        'Cache-Control': 'no-cache',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }

  if (!adminPreview) await recordVisit(env, id, request);
  let body = await object.text();
  body = injectSocialMeta(body, buildSocialMeta({
    id,
    title: record.title || '',
    description: record.description || '',
    origin: url.origin,
    html: body,
  }));
  if (showBadge) {
    body = injectBadge(body, lang);
  }
  return new Response(body, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      ETag: etag,
      'Last-Modified': lastModified,
      'Content-Security-Policy':
        'sandbox allow-scripts allow-forms allow-popups allow-modals allow-popups-to-escape-sandbox',
      'X-Robots-Tag': 'noindex',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

export async function handleVerifyPassword(request, env) {
  const url = new URL(request.url);
  const id = url.pathname.slice('/api/verify-password/'.length);
  if (!validId(id)) return new Response('Invalid ID', { status: 400 });

  const record = await getFileRecord(env, id);
  if (!record) return new Response('Not Found', { status: 404 });
  if (!record.password_hash) return new Response('Not Found', { status: 404 });

  const attempt = await checkRateLimit(env, getClientIp(request), `pwd-${id}`, 10, 600);
  if (!attempt.allowed) {
    return new Response('Too many password attempts. Retry later.', {
      status: 429,
      headers: { 'Retry-After': String(attempt.retryAfter), 'Cache-Control': 'no-store' },
    });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return new Response('Invalid form data', { status: 400 });
  }

  const password = (formData.get('password') || '').toString();
  const check = await verifyPagePassword(password, record.password_hash);

  if (!check.valid) {
    const lang = resolveLang(request);
    return new Response(renderPasswordPage(id, lang, true), {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control': 'no-store',
      },
    });
  }

  let storedHash = record.password_hash;
  if (check.needsUpgrade) {
    storedHash = await hashPagePassword(password);
    const database = getDatabase(env);
    if (database) {
      await database
        .prepare('UPDATE files SET password_hash = ? WHERE id = ?')
        .bind(storedHash, id)
        .run();
    }
  }
  const cookieValue = await passwordCookieValue(storedHash);

  // 密码正确，设置 cookie 并重定向
  return new Response(null, {
    status: 302,
    headers: {
      'Location': `/view/${id}`,
      'Set-Cookie': `osh_pwd_${id}=${cookieValue}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${CONFIG.SESSION_TTL_SECONDS}`,
      'Cache-Control': 'no-store',
    },
  });
}

export async function handlePublicContent(request, env) {
  const limited = await enforceViewRateLimit(request, env);
  if (limited) return limited;

  const url = new URL(request.url);
  const id = url.pathname.slice('/api/content/'.length);
  if (!validId(id)) return new Response('Invalid ID', { status: 400 });

  const record = await getFileRecord(env, id);
  if (!record || Number(record.encrypted) !== 1) {
    return new Response('Not Found', { status: 404 });
  }

  const object = await getBucket(env).get(id);
  if (!object) return new Response('Not Found', { status: 404 });

  return new Response(object.body, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
      'Referrer-Policy': 'no-referrer',
    },
  });
}
