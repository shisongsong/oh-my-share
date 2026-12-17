// Pre-publish screening for HTML that will be served on openanthropic.com.
//
// Multiple credential/phishing kits have hit this site, all of which Google Search Console
// later reported as "deceptive pages":
//   36fd3c703d - fake domain-registrar page with a DigiCert badge
//   41861a7713 - "ATTACHED DOC(2).html", a fake Adobe-PDF viewer that collected
//                email + password + phone and exfiltrated them through EmailJS
//                while pinging l2.io for the visitor's IP
//
// Every rule below is gated on a credential field, so an ordinary page is never
// flagged no matter what else it contains. That keeps false positives cheap to
// review (they are hidden, listed in /admin, restorable in one click) and keeps
// the screen explainable: the reason string says exactly what matched.
const OWN_HOST = /(^|\.)openanthropic\.com$/i;

// Third-party form/telemetry endpoints that credential kits use to receive
// what they steal. A page with a password field AND one of these is harvesting.
const EXFIL_HOST =
  /(?:emailjs|formspree|formsubmit|getform|web3forms|staticforms|formcarry|usebasin|formbold|sheetson|api\.telegram\.org|discord(?:app)?\.com\/api\/webhooks|l2\.io|ipify|ipapi\.co|ipinfo\.io|geolocation-db)\b/i;

// Hidden inputs that only exist to fingerprint the victim. Real login pages do
// not usually carry ip + browserVersion + dir as hidden fields.
const TELEMETRY_FIELD =
  /^(?:ip|userip|user_ip|ipaddr|ip_addr|ip_address|browser|browserversion|browser_version|useragent|user_agent|ua|os|platform|dir|device)$/i;

// Filenames the kits ship with. Only used together with a credential field.
const KIT_FILENAME =
  /attached[\s_.-]*doc(?:ument)?|adobe|docusign|pdf[\s_.-]*online|secure[\s_.-]*document|view[\s_.-]*document|invoice|payslip|payment[\s_.-]*receipt|scanned[\s_.-]*doc/i;

// Brand names that a credential page should not be claiming on a paste host.
const BRAND_CLAIM =
  /\b(?:Adobe|DocuSign|Microsoft|Office 365|Outlook|OneDrive|SharePoint|PayPal|Apple ID|iCloud|Dropbox|Google Drive|Wells Fargo|Chase|HSBC|DHL|FedEx|UPS)\b/i;

const BADGE = /\b(DigiCert|VeriSign|Norton Secured|McAfee SECURE|Trustwave|GeoTrust)\b/i;

function hostOf(url) {
  try {
    return new URL(url, 'https://openanthropic.com').host;
  } catch {
    return '';
  }
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*["']?([^"'\\s>]+)`, 'i'));
  return match ? match[1] : '';
}

/** Every input that could be asking for a secret. */
function credentialFields(html) {
  const out = [];
  for (const match of html.matchAll(/<input\b[^>]*>/gi)) {
    const tag = match[0];
    const type = attr(tag, 'type').toLowerCase();
    const name = attr(tag, 'name') || attr(tag, 'id');
    const looksSecret =
      type === 'password' ||
      /^(?:password|passwd|passphrase|pwd|current-password|user-pass|otp|one-time-code)$/i.test(name);
    if (looksSecret) out.push({ tag, type, name });
  }
  return out;
}

/**
 * Screen one HTML document (plus its upload filename) for credential-kit tells.
 *
 * @param {{html?: string, filename?: string}} input
 * @returns {{suspicious: boolean, reason?: string, score?: number}}
 */
export function screenUpload({ html, filename } = {}) {
  const text = typeof html === 'string' ? html.slice(0, 400_000) : '';
  const name = typeof filename === 'string' ? filename : '';
  const fields = text ? credentialFields(text) : [];

  // 0. Blob dropper (Incident 2026-12-03): the outer shell has no password
  //    field at all — it decodes a huge base64 HTML payload and auto-clicks a
  //    blob: link. The credential form only exists after decoding, so every
  //    credential-field rule below would miss it. Catch the shell itself.
  if (/\batob\s*\(/i.test(text) && /createObjectURL\s*\(/i.test(text) && /\.click\s*\(/i.test(text)) {
    const payload = text.match(/\b[A-Za-z0-9+/=]{4000,}/);
    if (payload) {
      return { suspicious: true, reason: 'base64 blob auto-navigation dropper', score: 10 };
    }
  }

  // 0b. Steganographic loader (GSC deceptive-page sample URL b3a9e7acc9,
  //     2026-12-16): a clean-looking loading page fetches a PNG from an
  //     external bucket, extracts STEGO_START/END base64, gunzips it and
  //     document.write()s a credential page. The outer shell has no credential
  //     field, so credential-only rules miss it; score 10 means auto-hide.
  if (
    /\batob\s*\(/i.test(text) &&
    /\bdocument\.write\s*\(/i.test(text) &&
    /(?:STEGO_START|STEGO_END|DecompressionStream|createObjectURL|new\s+Blob)/i.test(text)
  ) {
    const reason = /STEGO_(?:START|END)/i.test(text)
      ? 'steganographic external payload loader'
      : 'obfuscated fetch + document.write loader';
    return { suspicious: true, reason, score: 10 };
  }

  // Filename alone can only fire when the page also asks for a secret.
  if (!fields.length) {
    return { suspicious: false };
  }

  // 1. A password form that posts off-site is credential harvesting.
  for (const match of text.matchAll(/<form[^>]*\baction\s*=\s*["']([^"']+)["']/gi)) {
    const action = (match[1] || '').trim();
    if (!action || action.startsWith('#') || action.startsWith('javascript:')) continue;
    if (/^(mailto|tel):/i.test(action)) continue;
    const host = hostOf(action);
    if (host && !OWN_HOST.test(host)) {
      return { suspicious: true, reason: `password form posts to ${host}`, score: 9 };
    }
  }

  // 2. EmailJS is the kit in 41861a7713: no form action at all, the page sends
  //    the stolen values itself.
  if (/\bemailjs\s*\.\s*(?:send|init)\s*\(/i.test(text)) {
    return { suspicious: true, reason: 'password page sends data through EmailJS', score: 9 };
  }

  // 3. Any known exfil/telemetry service next to a credential field.
  const exfil = text.match(EXFIL_HOST);
  if (exfil) {
    return { suspicious: true, reason: `password page contacts ${exfil[0]}`, score: 8 };
  }

  // 4. A password field with no action, but the page redirects off-site.
  const redirect = text.match(
    /<meta[^>]+http-equiv\s*=\s*["']?refresh[^>]*content\s*=\s*["'][^"']*url=([^"'>\s]+)/i
  );
  if (redirect) {
    const host = hostOf(redirect[1]);
    if (host && !OWN_HOST.test(host)) {
      return { suspicious: true, reason: `password page redirects to ${host}`, score: 8 };
    }
  }

  // 5. Victim fingerprinting hidden in the form (ip + browserVersion + dir).
  const telemetry = new Set();
  for (const match of text.matchAll(/<input\b[^>]*>/gi)) {
    const tag = match[0];
    if (!/\bhidden\b/i.test(tag)) continue;
    const name = attr(tag, 'name') || attr(tag, 'id');
    if (TELEMETRY_FIELD.test(name)) telemetry.add(name.toLowerCase());
  }
  if (telemetry.size >= 2) {
    return {
      suspicious: true,
      reason: `password form also collects ${[...telemetry].slice(0, 4).join(', ')}`,
      score: 8,
    };
  }

  // 6. Impersonation: a brand claim, or a trust badge, on a page asking for a
  //    password. Real "here is my Adobe invoice" shares do not ask for one.
  const brand = text.match(BRAND_CLAIM) || name.match(BRAND_CLAIM);
  if (brand) {
    return { suspicious: true, reason: `password page impersonates ${brand[0]}`, score: 7 };
  }

  // 7. Kit filenames ("ATTACHED DOC(2).html") next to a credential field.
  const kitName = name.match(KIT_FILENAME);
  if (kitName) {
    return { suspicious: true, reason: `credential page named "${name.slice(0, 60)}"`, score: 7 };
  }

  // 8. Fake trust badges with a wide foreign-domain footprint (36fd3c703d).
  const badge = text.match(BADGE);
  if (badge) {
    const domains = [...text.matchAll(/\b([a-z0-9-]{2,}\.(?:com|net|co|io|org|xyz|top|site))\b/gi)]
      .map((m) => m[1].toLowerCase())
      .filter((domain) => !/openanthropic\.com$/i.test(domain));
    const unique = [...new Set(domains)];
    if (unique.length > 60) {
      return {
        suspicious: true,
        reason: `${badge[0]} badge with ${unique.length} foreign domains`,
        score: 7,
      };
    }
  }

  return { suspicious: false };
}

/** Backwards-compatible wrapper for the pasted-HTML path. */
export function screenPastedHtml(content) {
  return screenUpload({ html: typeof content === 'string' ? content : '' });
}

/** Screen a set of {path, text} documents (folder uploads); returns first hit. */
export function screenDocuments(documents) {
  for (const doc of documents || []) {
    if (!doc || typeof doc.text !== 'string') continue;
    const screen = screenUpload({ html: doc.text, filename: doc.path });
    if (screen.suspicious) {
      return { ...screen, path: doc.path || '' };
    }
  }
  return { suspicious: false };
}

export const SUSPICIOUS_UPLOAD_REPLY =
  'This upload was withheld automatically because it looks like a credential page. Email 1400875096@qq.com if this is a mistake.';
