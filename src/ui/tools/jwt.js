import { $, $$, tr, escapeHtml, copyText, downloadText, debounce, base64UrlToBytes, setButtonBusy, flash } from './shared.js';
import { highlightJson } from './json.js';

const SAMPLES = {
  hs256: {
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwNDIiLCJuYW1lIjoiRGVtbyBVc2VyIiwicm9sZXMiOlsiZGV2ZWxvcGVyIiwiYWRtaW4iXSwiaXNzIjoib2gtbXktc2hhcmUiLCJhdWQiOiJ0b29scyIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjo0MTAyNDQ0ODAwLCJqdGkiOiJjMGE2YWU3NC01NjNlLTQwYzEtOWFlOC1iZjYwZjFkYzBmZGMifQ.P-m4GWiq0DO15aP8qgGCITuIVG788xB9l_aZgm3NkT4',
    key: 'demo-secret-change-me-32-bytes!!',
  },
  expired: {
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwNDIiLCJuYW1lIjoiRGVtbyBVc2VyIiwiaXNzIjoib2gtbXktc2hhcmUiLCJhdWQiOiJ0b29scyIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjoxNzAwMDAwMDAwfQ.Qx1PeoqKQE18qy0efdPtRrc7G-6idPOcOu_RpD8kn1w',
    key: 'demo-secret-change-me-32-bytes!!',
  },
  none: {
    token: 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJndWVzdCIsInJvbGUiOiJ2aWV3ZXIifQ.',
    key: '',
  },
};

const HASH_BITS = { 256: 'SHA-256', 384: 'SHA-384', 512: 'SHA-512' };
const HMAC_ALGS = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' };
const RS_ALGS = { RS256: 'SHA-256', RS384: 'SHA-384', RS512: 'SHA-512' };
const PS_ALGS = { PS256: 'SHA-256', PS384: 'SHA-384', PS512: 'SHA-512' };
const ES_ALGS = { ES256: { hash: 'SHA-256', curve: 'P-256' }, ES384: { hash: 'SHA-384', curve: 'P-384' }, ES512: { hash: 'SHA-512', curve: 'P-521' } };

const CLAIM_INFO = {
  iss: ['Issuer', '签发方'],
  sub: ['Subject', '主体'],
  aud: ['Audience', '受众'],
  exp: ['Expiration', '过期时间'],
  nbf: ['Not before', '生效时间'],
  iat: ['Issued at', '签发时间'],
  jti: ['JWT ID', 'JWT 标识'],
  auth_time: ['Auth time', '认证时间'],
  nonce: ['Nonce', '随机串'],
  azp: ['Authorized party', '授权方'],
  scope: ['Scope', '权限范围'],
  roles: ['Roles', '角色'],
  name: ['Name', '名称'],
  email: ['Email', '邮箱'],
};
const TIME_CLAIMS = new Set(['exp', 'nbf', 'iat', 'auth_time']);

function humanDuration(ms) {
  const abs = Math.abs(ms);
  const units = [
    [365 * 864e5, 'year', '年'],
    [30 * 864e5, 'month', '个月'],
    [864e5, 'day', '天'],
    [36e5, 'hour', '小时'],
    [6e4, 'minute', '分钟'],
    [1e3, 'second', '秒'],
  ];
  for (const [size, en, zh] of units) {
    if (abs >= size || size === 1e3) {
      const amount = Math.max(1, Math.round(abs / size));
      return tr(`${amount} ${en}${amount === 1 ? '' : 's'}`, `${amount} ${zh}`);
    }
  }
  return tr('0 seconds', '0 秒');
}

function relativeFromNow(ms) {
  const diff = ms - Date.now();
  if (Math.abs(diff) < 1000) return tr('now', '刚刚');
  return diff > 0 ? tr(`in ${humanDuration(diff)}`, `${humanDuration(diff)}后`) : tr(`${humanDuration(diff)} ago`, `${humanDuration(diff)}前`);
}

function formatEpoch(seconds) {
  const date = new Date(seconds * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
}

function algFamily(alg) {
  if (!alg) return 'missing';
  if (alg === 'none') return 'none';
  if (HMAC_ALGS[alg]) return 'hmac';
  if (RS_ALGS[alg]) return 'rsa';
  if (PS_ALGS[alg]) return 'pss';
  if (ES_ALGS[alg]) return 'ecdsa';
  return 'unsupported';
}

function algLabel(alg) {
  const family = algFamily(alg);
  if (family === 'hmac') return tr('HMAC — symmetric shared secret', 'HMAC — 对称共享密钥');
  if (family === 'rsa') return tr('RSA PKCS#1 v1.5 — public key', 'RSA PKCS#1 v1.5 — 公钥');
  if (family === 'pss') return tr('RSA-PSS — public key', 'RSA-PSS — 公钥');
  if (family === 'ecdsa') return tr('ECDSA — public key', 'ECDSA — 公钥');
  if (family === 'none') return tr('Unsigned token — no signature', '无签名 token');
  if (family === 'missing') return tr('No alg in header', 'header 中没有 alg');
  return tr('Unsupported algorithm', '不支持的算法');
}

function keyBytesFromInput(raw, encoding) {
  if (encoding === 'utf8') return new TextEncoder().encode(raw);
  if (encoding === 'base64') {
    const clean = raw.replace(/\s+/g, '');
    try {
      const binary = atob(clean);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return bytes;
    } catch {
      throw new Error(tr('Secret is not valid Base64.', '密钥不是有效的 Base64。'));
    }
  }
  const clean = raw.replace(/\s+/g, '');
  try {
    return base64UrlToBytes(clean);
  } catch {
    throw new Error(tr('Secret is not valid Base64URL.', '密钥不是有效的 Base64URL。'));
  }
}

function pemToBytes(pem) {
  const text = pem.trim();
  if (/PRIVATE KEY/i.test(text)) throw new Error(tr('This looks like a private key. Paste the public key instead.', '这看起来是私钥，请粘贴公钥。'));
  const match = text.match(/-----BEGIN PUBLIC KEY-----([\s\S]+?)-----END PUBLIC KEY-----/);
  if (!match) {
    throw new Error(tr('PEM must be an SPKI public key (BEGIN PUBLIC KEY).', 'PEM 必须是 SPKI 公钥（BEGIN PUBLIC KEY）。'));
  }
  const body = match[1].replace(/\s+/g, '');
  let binary;
  try {
    binary = atob(body);
  } catch {
    throw new Error(tr('PEM body is not valid Base64.', 'PEM 内容不是有效的 Base64。'));
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function parseAsymmetricKey(raw, kid) {
  const text = raw.trim();
  if (!text) throw new Error(tr('Paste a public key to verify this token.', '请粘贴公钥来验证这个 token。'));
  if (text.startsWith('{')) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(tr('Key JSON is invalid.', '密钥 JSON 无效。'));
    }
    let jwk = parsed;
    if (Array.isArray(parsed.keys)) {
      const keys = parsed.keys;
      if (kid) {
        jwk = keys.find((item) => String(item.kid) === String(kid));
        if (!jwk) throw new Error(tr(`No key in this JWKS matches kid "${kid}".`, `JWKS 中没有 kid 为「${kid}」的密钥。`));
      } else if (keys.length === 1) {
        jwk = keys[0];
      } else {
        throw new Error(tr(`This JWKS has ${keys.length} keys. Token kid is missing, so select a single key or add kid to the token.`, `该 JWKS 有 ${keys.length} 个密钥，但 token 没有 kid；请只粘贴一个密钥，或让 token 带 kid。`));
      }
    }
    if (!jwk || typeof jwk !== 'object' || !jwk.kty) throw new Error(tr('JWK is missing kty.', 'JWK 缺少 kty。'));
    if ('d' in jwk || 'k' in jwk) throw new Error(tr('This JWK contains private material. Paste only the public key.', '这个 JWK 包含私钥材料，请只粘贴公钥。'));
    return { kind: 'jwk', value: jwk };
  }
  return { kind: 'pem', value: pemToBytes(text) };
}

export function initJwt(root) {
  const input = $('[data-jwt-input]', root);
  const headerEl = $('[data-jwt-header]', root);
  const payloadEl = $('[data-jwt-payload]', root);
  const claimsEl = $('[data-jwt-claims]', root);
  const claimsEmpty = $('[data-jwt-claims-empty]', root);
  const checksEl = $('[data-jwt-checks]', root);
  const strip = $('[data-jwt-strip]', root);
  const alert = $('[data-jwt-alert]', root);
  const alertText = $('[data-jwt-alert-text]', root);
  const status = $('[data-jwt-status]', root);
  const statusText = $('[data-jwt-status-text]', root);
  const stats = $('[data-jwt-stats]', root);
  const inputMeta = $('[data-jwt-input-meta]', root);
  const algBadge = $('[data-jwt-alg-badge]', root);
  const exampleSelect = $('[data-jwt-example]', root);
  const clearBtn = $('[data-jwt-clear]', root);
  const pasteBtn = $('[data-jwt-paste]', root);
  const keyInput = $('[data-jwt-key]', root);
  const keyLabel = $('[data-jwt-key-label]', root);
  const keyField = $('[data-jwt-key-field]', root);
  const encWrap = $('[data-jwt-enc-wrap]', root);
  const secretEncoding = $('[data-jwt-secret-encoding]', root);
  const verifyNote = $('[data-jwt-verify-note]', root);
  const verifyBtn = $('[data-jwt-verify]', root);
  const verifyBadge = $('[data-jwt-verify-badge]', root);
  const verifyResult = $('[data-jwt-verify-result]', root);
  const copyHeaderBtn = $('[data-jwt-copy-header]', root);
  const copyPayloadBtn = $('[data-jwt-copy-payload]', root);
  const copyDecodedBtn = $('[data-jwt-copy-decode]', root);
  const downloadBtn = $('[data-jwt-download]', root);
  let payloadTab = 'claims';

  let decoded = null;
  let verifyState = { status: 'unverified', message: '' };

  const setStatus = (kind, message) => {
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-error', kind === 'error');
    statusText.textContent = message;
  };

  const syncPayloadTabs = () => {
    $$('[data-jwt-payload-tab]', root).forEach((btn) => {
      const active = btn.dataset.jwtPayloadTab === payloadTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('[data-jwt-payload-panel]', root).forEach((panel) => { panel.hidden = panel.dataset.jwtPayloadPanel !== payloadTab; });
  };

  const clearView = () => {
    decoded = null;
    headerEl.innerHTML = '';
    payloadEl.innerHTML = '';
    claimsEl.innerHTML = '';
    claimsEl.hidden = true;
    claimsEmpty.hidden = false;
    checksEl.innerHTML = '';
    algBadge.textContent = '';
    algBadge.className = 'tw-badge';
    alert.hidden = true;
    inputMeta.textContent = '';
    stats.textContent = '';
    verifyState = { status: 'unverified', message: '' };
    renderVerificationState();
    renderKeyUI();
  };

  const renderVerificationState = () => {
    verifyBadge.className = 'tw-badge';
    if (verifyState.status === 'valid') {
      verifyBadge.classList.add('is-ok');
      verifyBadge.textContent = tr('Valid signature', '签名有效');
    } else if (verifyState.status === 'invalid') {
      verifyBadge.classList.add('is-danger');
      verifyBadge.textContent = tr('Invalid signature', '签名无效');
    } else if (verifyState.status === 'error') {
      verifyBadge.classList.add('is-warn');
      verifyBadge.textContent = tr('Could not verify', '无法验证');
    } else if (verifyState.status === 'none') {
      verifyBadge.classList.add('is-warn');
      verifyBadge.textContent = tr('Unsigned', '未签名');
    } else if (verifyState.status === 'unsupported') {
      verifyBadge.classList.add('is-warn');
      verifyBadge.textContent = tr('Unsupported', '不支持');
    } else {
      verifyBadge.classList.add('is-muted');
      verifyBadge.textContent = tr('Not verified', '未验证');
    }
    if (verifyState.status === 'unverified') {
      verifyResult.hidden = true;
      verifyResult.textContent = '';
      verifyResult.className = 'tw-verify-result';
      return;
    }
    verifyResult.hidden = false;
    verifyResult.textContent = verifyState.message;
    verifyResult.className = 'tw-verify-result';
    if (verifyState.status === 'valid') verifyResult.classList.add('is-ok');
    else if (verifyState.status === 'invalid') verifyResult.classList.add('is-danger');
    else verifyResult.classList.add('is-warn');
  };

  const renderKeyUI = () => {
    const alg = decoded?.alg || '';
    const family = algFamily(alg);
    if (family === 'hmac') {
      keyLabel.textContent = tr('Shared secret', '共享密钥');
      keyInput.placeholder = tr('Paste the HMAC secret — never leaves this browser', '粘贴 HMAC 密钥，不会离开浏览器');
      encWrap.hidden = false;
      verifyBtn.disabled = false;
    } else if (family === 'rsa' || family === 'pss' || family === 'ecdsa') {
      keyLabel.textContent = tr('Public key', '公钥');
      keyInput.placeholder = tr('Paste PEM (BEGIN PUBLIC KEY), a JWK, or a JWKS JSON', '粘贴 PEM（BEGIN PUBLIC KEY）、JWK 或 JWKS JSON');
      encWrap.hidden = true;
      verifyBtn.disabled = false;
    } else {
      keyLabel.textContent = tr('Key', '密钥');
      keyInput.placeholder = family === 'none' ? tr('alg: none has no signature to verify', 'alg: none 没有签名可验证') : tr('Decode a supported JWT first', '请先解码一个受支持的 JWT');
      encWrap.hidden = family !== 'hmac';
      verifyBtn.disabled = true;
    }
    verifyNote.textContent = family === 'hmac'
      ? tr('HMAC verification checks header.payload against your secret using WebCrypto. The key stays in this tab.', 'HMAC 使用 WebCrypto 在本标签页内对 header.payload 做校验，密钥不会上传。')
      : family === 'rsa' || family === 'pss' || family === 'ecdsa'
        ? tr('Paste a public key or JWKS from your issuer. No remote key URL is fetched automatically.', '粘贴签发方的公钥或 JWKS；不会自动请求远程密钥地址。')
        : tr('Choose a supported algorithm (HS/RS/PS/ES 256–512) to enable local verification.', '选择受支持的算法（HS/RS/PS/ES 256–512）后可本地验证。');
  };

  const resetVerification = () => {
    verifyState = { status: 'unverified', message: '' };
    renderVerificationState();
    renderChecks();
    updateStatus();
  };

  const claimRows = (payload) => {
    const keys = Object.keys(payload);
    const ordered = [...keys].sort((a, b) => {
      const aTime = TIME_CLAIMS.has(a) ? 0 : 1;
      const bTime = TIME_CLAIMS.has(b) ? 0 : 1;
      if (aTime !== bTime) return aTime - bTime;
      return 0;
    });
    const rows = ordered.map((key) => {
      const value = payload[key];
      const label = CLAIM_INFO[key] ? tr(CLAIM_INFO[key][0], CLAIM_INFO[key][1]) : '';
      let valueHtml = `<code>${escapeHtml(JSON.stringify(value))}</code>`;
      let note = '';
      let tone = '';
      if (TIME_CLAIMS.has(key) && typeof value === 'number') {
        const formatted = formatEpoch(value);
        if (formatted) {
          valueHtml = `<code>${escapeHtml(formatted)}</code>`;
          note = relativeFromNow(value * 1000);
          if (key === 'exp') {
            if (value * 1000 < Date.now()) tone = 'is-danger';
            else if (value * 1000 - Date.now() < 864e5) tone = 'is-warn';
          }
          if (key === 'nbf' && value * 1000 > Date.now()) {
            note = tr(`not valid yet — ${relativeFromNow(value * 1000)}`, `尚未生效 — ${relativeFromNow(value * 1000)}`);
            tone = 'is-warn';
          }
        }
      }
      if (Array.isArray(value) || (value && typeof value === 'object')) {
        valueHtml = `<code class="tw-claim-object">${escapeHtml(JSON.stringify(value, null, 2))}</code>`;
      }
      return `<div class="tw-claim ${tone}"><div class="tw-claim-key"><code>${escapeHtml(key)}</code>${label ? `<span>${escapeHtml(label)}</span>` : ''}</div><div class="tw-claim-value">${valueHtml}${note ? `<span class="tw-claim-note">${escapeHtml(note)}</span>` : ''}</div></div>`;
    });
    return rows.join('');
  };

  const renderChecks = () => {
    if (!decoded) {
      checksEl.innerHTML = '';
      return;
    }
    const { header, payload, alg } = decoded;
    const family = algFamily(alg);
    const checks = [];
    checks.push({
      state: family === 'none' || family === 'unsupported' || family === 'missing' ? 'warn' : 'ok',
      label: tr('Algorithm', '算法'),
      badge: alg || '—',
      text: algLabel(alg),
    });
    if (typeof payload.exp === 'number') {
      const ms = payload.exp * 1000;
      if (ms < Date.now()) checks.push({ state: 'danger', label: tr('Expiry', '过期时间'), badge: tr('Expired', '已过期'), text: `${formatEpoch(payload.exp)} · ${relativeFromNow(ms)}` });
      else if (ms - Date.now() < 36e5) checks.push({ state: 'warn', label: tr('Expiry', '过期时间'), badge: tr('Expires soon', '即将过期'), text: `${formatEpoch(payload.exp)} · ${relativeFromNow(ms)}` });
      else checks.push({ state: 'ok', label: tr('Expiry', '过期时间'), badge: tr('Valid', '有效'), text: `${formatEpoch(payload.exp)} · ${relativeFromNow(ms)}` });
    } else {
      checks.push({ state: 'warn', label: tr('Expiry', '过期时间'), badge: tr('No exp', '无 exp'), text: tr('No exp claim — this token does not expire by itself.', '没有 exp 声明 — token 本身不会过期。') });
    }
    if (typeof payload.nbf === 'number') {
      const ms = payload.nbf * 1000;
      checks.push({ state: ms > Date.now() ? 'warn' : 'ok', label: tr('Not before', '生效时间'), badge: ms > Date.now() ? tr('Not yet valid', '尚未生效') : tr('Active', '已生效'), text: `${formatEpoch(payload.nbf)} · ${relativeFromNow(ms)}` });
    }
    if (typeof payload.iat === 'number') {
      checks.push({ state: 'info', label: tr('Issued at', '签发时间'), badge: tr('Issued', '已签发'), text: `${formatEpoch(payload.iat)} · ${relativeFromNow(payload.iat * 1000)}` });
    }
    if (header.jku || header.x5u) {
      checks.push({ state: 'warn', label: tr('Remote key URL', '远程密钥地址'), badge: 'jku/x5u', text: tr('Header references a remote key URL. Verify keys out-of-band; this tool never fetches it.', 'Header 引用了远程密钥地址。请通过可信渠道核对公钥，本工具不会自动请求。') });
    }
    if (family === 'hmac' && verifyState.status === 'valid' && verifyState.weakSecret) {
      checks.push({ state: 'warn', label: tr('Secret strength', '密钥强度'), badge: tr('Short secret', '密钥偏短'), text: tr('The HMAC secret is shorter than the hash output; use at least 32 random bytes in production.', 'HMAC 密钥短于哈希输出长度；生产环境建议至少 32 字节随机密钥。') });
    }
    const signatureState = verifyState.status === 'unverified' ? 'info'
      : verifyState.status === 'valid' ? 'ok'
        : verifyState.status === 'invalid' ? 'danger'
          : verifyState.status === 'none' || verifyState.status === 'unsupported' ? 'warn' : 'warn';
    const signatureBadge = verifyState.status === 'valid' ? tr('Valid', '有效')
      : verifyState.status === 'invalid' ? tr('Invalid', '无效')
        : verifyState.status === 'none' ? tr('Unsigned', '未签名')
          : verifyState.status === 'unsupported' ? tr('Unsupported', '不支持')
            : verifyState.status === 'error' ? tr('Error', '出错') : tr('Not verified', '未验证');
    checks.push({
      state: signatureState,
      label: tr('Signature', '签名'),
      badge: signatureBadge,
      text: verifyState.status === 'valid' ? tr(`Verified locally with ${alg}.`, `已使用 ${alg} 在本地验证。`)
        : verifyState.status === 'invalid' ? tr('Signature does not match these exact token bytes and key.', '签名与当前 token 字节及密钥不匹配。')
          : verifyState.status === 'none' ? tr('alg: none — no signature exists. Never accept this in production.', 'alg: none — 没有签名，生产环境不要接受。')
            : verifyState.status === 'unsupported' ? tr(`${alg || 'This algorithm'} cannot be verified in this browser.`, `无法在此浏览器验证 ${alg || '该算法'}。`)
              : verifyState.status === 'error' ? verifyState.message : tr('Decoding is not verification. Add a key below to verify locally.', '解码不等于验证。请在下方输入密钥进行本地验证。'),
    });
    checksEl.innerHTML = checks.map((item) => `<div class="tw-check tw-check-${item.state}"><span class="tw-check-dot"></span><div class="tw-check-body"><div class="tw-check-top"><span class="tw-check-label">${escapeHtml(item.label)}</span><span class="tw-badge tw-badge-${item.state}">${escapeHtml(item.badge)}</span></div><p class="tw-check-text">${escapeHtml(item.text)}</p></div></div>`).join('');
  };

  const renderDecoded = () => {
    if (!decoded) return;
    const { header, payload, parts, alg } = decoded;
    const headerText = JSON.stringify(header, null, 2);
    const payloadText = JSON.stringify(payload, null, 2);
    headerEl.innerHTML = highlightJson(headerText);
    payloadEl.innerHTML = highlightJson(payloadText);
    const claimHtml = claimRows(payload);
    claimsEl.innerHTML = claimHtml;
    claimsEl.hidden = !claimHtml;
    claimsEmpty.hidden = Boolean(claimHtml);
    claimsEmpty.textContent = tr('No claims in payload.', 'payload 中没有声明。');
    algBadge.textContent = alg || tr('No alg', '无 alg');
    algBadge.className = `tw-badge ${algFamily(alg) === 'none' || algFamily(alg) === 'unsupported' || algFamily(alg) === 'missing' ? 'is-warn' : 'is-ok'}`;
    inputMeta.textContent = tr(`${parts[0].length} · ${parts[1].length} · ${parts[2].length} chars`, `${parts[0].length} · ${parts[1].length} · ${parts[2].length} 字符`);
    stats.textContent = tr(`${alg || 'unknown alg'} · ${decoded.token.length} chars`, `${alg || '未知算法'} · ${decoded.token.length} 字符`);
    renderChecks();
    renderKeyUI();
    renderVerificationState();
  };

  const renderStrip = (parts) => {
    if (!parts || parts.length < 3) {
      strip.innerHTML = `<span class="tw-token-empty">${escapeHtml(tr('header.payload.signature', 'header.payload.signature'))}</span>`;
      return;
    }
    const total = Math.max(1, parts[0].length + parts[1].length + parts[2].length);
    const seg = (label, value, cls) => `<span class="tw-token-seg ${cls}" style="flex:${Math.max(1, value.length)}" title="${escapeHtml(value.length)} chars"><span>${escapeHtml(label)}</span></span>`;
    strip.innerHTML = `${seg(tr('Header', 'Header'), parts[0], 'part-header')}<span class="tw-token-dot">.</span>${seg(tr('Payload', 'Payload'), parts[1], 'part-payload')}<span class="tw-token-dot">.</span>${seg(parts[2] ? tr('Signature', 'Signature') : tr('Empty signature', '空签名'), parts[2], 'part-sig')}`;
    strip.style.setProperty('--token-len', `${total}`);
  };

  const decodeError = (message) => {
    const parts = input.value.trim().replace(/^bearer\s+/i, '').split('.');
    if (parts.length >= 3) renderStrip(parts);
    else strip.innerHTML = `<span class="tw-token-empty">${escapeHtml(tr('header.payload.signature', 'header.payload.signature'))}</span>`;
    decoded = null;
    headerEl.innerHTML = '';
    payloadEl.innerHTML = '';
    claimsEl.innerHTML = '';
    claimsEl.hidden = true;
    claimsEmpty.hidden = false;
    claimsEmpty.textContent = tr('Fix the token to see claims.', '修正 token 后查看声明。');
    checksEl.innerHTML = '';
    algBadge.textContent = '';
    algBadge.className = 'tw-badge';
    alert.hidden = false;
    alertText.textContent = message;
    inputMeta.textContent = '';
    stats.textContent = '';
    verifyState = { status: 'unverified', message: '' };
    renderVerificationState();
    renderKeyUI();
    setStatus('error', tr('Invalid JWT', 'JWT 无效'));
  };

  const decode = () => {
    const raw = input.value.trim();
    if (!raw) {
      clearView();
      strip.innerHTML = `<span class="tw-token-empty">${escapeHtml(tr('header.payload.signature', 'header.payload.signature'))}</span>`;
      setStatus('idle', tr('Paste a JWT to inspect it', '粘贴 JWT 开始检查'));
      return;
    }
    const token = raw.replace(/^bearer\s+/i, '').replace(/\s+/g, '');
    const parts = token.split('.');
    if (parts.length === 5) {
      decodeError(tr('This is an encrypted JWT (JWE) with 5 parts. This inspector decodes signed JWS tokens (3 parts) only.', '这是 5 段的加密 JWT（JWE）。本工具只解码 3 段的签名 JWS token。'));
      return;
    }
    if (parts.length !== 3) {
      decodeError(tr(`Expected 3 dot-separated parts, found ${parts.length}.`, `需要 3 段以点分隔的内容，实际找到 ${parts.length} 段。`));
      return;
    }
    renderStrip(parts);
    if (parts[0].length + parts[1].length === 0) {
      decodeError(tr('Token has empty header and payload.', 'token 的 header 和 payload 为空。'));
      return;
    }
    try {
      let header;
      let payload;
      try {
        header = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0])));
      } catch {
        throw new Error(tr('Header is not valid Base64URL JSON.', 'header 不是有效的 Base64URL JSON。'));
      }
      try {
        payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])));
      } catch {
        throw new Error(tr('Payload is not valid Base64URL JSON.', 'payload 不是有效的 Base64URL JSON。'));
      }
      if (!header || typeof header !== 'object' || Array.isArray(header)) throw new Error(tr('Header must be a JSON object.', 'header 必须是 JSON 对象。'));
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error(tr('Payload must be a JSON object.', 'payload 必须是 JSON 对象。'));
      decoded = { token, parts, header, payload, alg: typeof header.alg === 'string' ? header.alg : '' };
      verifyState = algFamily(decoded.alg) === 'none'
        ? { status: 'none', message: tr('alg: none has no signature. Treat this token as untrusted.', 'alg: none 没有签名，请将此 token 视为不可信。') }
        : { status: 'unverified', message: '' };
      alert.hidden = true;
      renderDecoded();
      setStatus('ok', tr('Decoded locally — signature not verified', '已本地解码 — 尚未验证签名'));
      updateStatus();
    } catch (error) {
      decodeError(error.message || String(error));
    }
  };

  const updateStatus = () => {
    if (!decoded) return;
    if (verifyState.status === 'valid') setStatus('ok', tr('Decoded locally · signature valid', '已本地解码 · 签名有效'));
    else if (verifyState.status === 'invalid') setStatus('error', tr('Decoded locally · signature invalid', '已本地解码 · 签名无效'));
    else if (verifyState.status === 'error') setStatus('error', tr('Decoded locally · verification failed', '已本地解码 · 验证失败'));
    else if (verifyState.status === 'none') setStatus('idle', tr('Decoded locally · unsigned token', '已本地解码 · 未签名 token'));
    else if (verifyState.status === 'unsupported') setStatus('error', tr('Decoded locally · unsupported algorithm', '已本地解码 · 不支持的算法'));
    else setStatus('ok', tr('Decoded locally — signature not verified', '已本地解码 — 尚未验证签名'));
  };

  const verify = async () => {
    if (!decoded) return;
    const { parts, header, alg, token } = decoded;
    const family = algFamily(alg);
    if (family === 'none') {
      verifyState = { status: 'none', message: tr('alg: none has no signature. Treat this token as untrusted.', 'alg: none 没有签名，请将此 token 视为不可信。') };
      renderVerificationState();
      renderChecks();
      updateStatus();
      return;
    }
    if (family === 'missing' || family === 'unsupported') {
      verifyState = { status: 'unsupported', message: tr(`${alg || 'This algorithm'} is not supported for local verification. Supported: HS/RS/PS/ES 256–512.`, `不支持本地验证 ${alg || '该算法'}。支持：HS/RS/PS/ES 256–512。`) };
      renderVerificationState();
      renderChecks();
      updateStatus();
      return;
    }
    if (!window.crypto?.subtle) {
      verifyState = { status: 'error', message: tr('WebCrypto is unavailable in this browser context. Use HTTPS or localhost.', '当前浏览器环境不支持 WebCrypto，请使用 HTTPS 或 localhost。') };
      renderVerificationState();
      renderChecks();
      updateStatus();
      return;
    }
    if (!parts[2]) {
      verifyState = { status: 'invalid', message: tr('Signature segment is empty.', '签名段为空。') };
      renderVerificationState();
      renderChecks();
      updateStatus();
      return;
    }
    setButtonBusy(verifyBtn, true);
    try {
      let sigBytes;
      try {
        sigBytes = base64UrlToBytes(parts[2]);
      } catch {
        throw new Error(tr('Signature is not valid Base64URL.', '签名不是有效的 Base64URL。'));
      }
      const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
      const rawKey = keyInput.value;
      if (!rawKey.trim()) throw new Error(tr('Paste the verification key first.', '请先粘贴验证密钥。'));
      let valid = false;
      let weakSecret = false;
      if (family === 'hmac') {
        const bytes = keyBytesFromInput(rawKey, secretEncoding.value);
        const hash = HMAC_ALGS[alg];
        weakSecret = bytes.length < Number(alg.slice(2)) / 8;
        const key = await crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash }, false, ['verify']);
        valid = await crypto.subtle.verify('HMAC', key, sigBytes, data);
      } else {
        const material = parseAsymmetricKey(rawKey, header.kid);
        if (family === 'rsa') {
          const params = { name: 'RSASSA-PKCS1-v1_5', hash: RS_ALGS[alg] };
          const key = material.kind === 'jwk'
            ? await crypto.subtle.importKey('jwk', material.value, params, false, ['verify'])
            : await crypto.subtle.importKey('spki', material.value, params, false, ['verify']);
          valid = await crypto.subtle.verify(params, key, sigBytes, data);
        } else if (family === 'pss') {
          const bits = Number(alg.slice(2));
          const params = { name: 'RSA-PSS', hash: PS_ALGS[alg] };
          const key = material.kind === 'jwk'
            ? await crypto.subtle.importKey('jwk', material.value, params, false, ['verify'])
            : await crypto.subtle.importKey('spki', material.value, params, false, ['verify']);
          valid = await crypto.subtle.verify({ name: 'RSA-PSS', saltLength: bits / 8 }, key, sigBytes, data);
        } else {
          const spec = ES_ALGS[alg];
          const params = { name: 'ECDSA', namedCurve: spec.curve };
          const key = material.kind === 'jwk'
            ? await crypto.subtle.importKey('jwk', material.value, params, false, ['verify'])
            : await crypto.subtle.importKey('spki', material.value, params, false, ['verify']);
          valid = await crypto.subtle.verify({ name: 'ECDSA', hash: spec.hash }, key, sigBytes, data);
        }
      }
      if (valid) {
        verifyState = {
          status: 'valid',
          weakSecret,
          message: tr(`Valid ${alg} signature. Verified locally against the original header.payload bytes.`, `${alg} 签名有效。已基于原始 header.payload 字节在本地验证。`),
        };
      } else {
        verifyState = {
          status: 'invalid',
          message: tr('Invalid signature. The key, algorithm, or token bytes do not match.', '签名无效。密钥、算法或 token 字节不匹配。'),
        };
      }
    } catch (error) {
      verifyState = { status: 'error', message: tr(`Verification failed: ${error?.message || error}`, `验证失败：${error?.message || error}`) };
    } finally {
      setButtonBusy(verifyBtn, false);
      renderVerificationState();
      renderChecks();
      updateStatus();
    }
  };

  const loadExample = (name, autoVerify = true) => {
    const sample = SAMPLES[name];
    if (!sample) return;
    input.value = sample.token;
    keyInput.value = sample.key || '';
    secretEncoding.value = 'utf8';
    decode();
    if (autoVerify && sample.key) verify();
  };

  const decodedJson = () => {
    if (!decoded) return '';
    return JSON.stringify({ header: decoded.header, payload: decoded.payload }, null, 2);
  };

  input.addEventListener('input', () => {
    resetVerification();
    debouncedDecode();
  });
  const debouncedDecode = debounce(decode, 110);
  keyInput.addEventListener('input', resetVerification);
  secretEncoding.addEventListener('change', resetVerification);
  $$('[data-jwt-payload-tab]', root).forEach((btn) => btn.addEventListener('click', () => {
    payloadTab = btn.dataset.jwtPayloadTab;
    syncPayloadTabs();
  }));
  exampleSelect.addEventListener('change', () => {
    if (exampleSelect.value) loadExample(exampleSelect.value, true);
    exampleSelect.value = '';
  });
  clearBtn.addEventListener('click', () => {
    input.value = '';
    keyInput.value = '';
    decode();
    input.focus();
  });
  pasteBtn.addEventListener('click', async () => {
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          input.value = text;
          decode();
          return;
        }
      }
      input.focus();
      setStatus('idle', tr('Press Cmd/Ctrl+V in the token box', '请在输入框按 Cmd/Ctrl+V'));
    } catch {
      input.focus();
      setStatus('idle', tr('Clipboard blocked — press Cmd/Ctrl+V instead', '剪贴板权限受限，请直接按 Cmd/Ctrl+V'));
    }
  });
  verifyBtn.addEventListener('click', verify);
  keyInput.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      verify();
    }
  });
  input.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      decode();
    }
  });
  copyHeaderBtn.addEventListener('click', async () => {
    if (!decoded) return;
    const ok = await copyText(JSON.stringify(decoded.header, null, 2));
    if (ok) flash(copyHeaderBtn, tr('Copied', '已复制'));
    setStatus(ok ? 'ok' : 'error', ok ? tr('Header copied', '已复制 header') : tr('Copy failed', '复制失败'));
  });
  copyPayloadBtn.addEventListener('click', async () => {
    if (!decoded) return;
    const ok = await copyText(JSON.stringify(decoded.payload, null, 2));
    if (ok) flash(copyPayloadBtn, tr('Copied', '已复制'));
    setStatus(ok ? 'ok' : 'error', ok ? tr('Payload copied', '已复制 payload') : tr('Copy failed', '复制失败'));
  });
  copyDecodedBtn.addEventListener('click', async () => {
    if (!decoded) return;
    const ok = await copyText(decodedJson());
    setStatus(ok ? 'ok' : 'error', ok ? tr('Decoded JSON copied', '已复制解码 JSON') : tr('Copy failed', '复制失败'));
  });
  downloadBtn.addEventListener('click', () => {
    if (!decoded) return;
    downloadText('decoded-jwt.json', decodedJson(), 'application/json');
    setStatus('ok', tr('Download started', '已开始下载'));
  });

  syncPayloadTabs();
  strip.innerHTML = `<span class="tw-token-empty">${escapeHtml(tr('header.payload.signature', 'header.payload.signature'))}</span>`;
  if (SAMPLES.hs256) {
    input.value = SAMPLES.hs256.token;
    keyInput.value = SAMPLES.hs256.key;
    decode();
  }
}
