// Minimal, conservative pre-publish screen for pasted HTML.
//
// Google flagged openanthropic.com as "deceptive pages" after an anonymous
// upload impersonated a domain registrar with a fake DigiCert badge. The site
// has no review queue, so the cheapest defence is to catch the one pattern
// that is almost never legitimate on a sharing service: a password field that
// submits to somebody else's server.
const OWN_HOST = /(^|\.)openanthropic\.com$/i;

function hostOf(url) {
  try {
    return new URL(url, 'https://openanthropic.com').host;
  } catch {
    return '';
  }
}

export function screenPastedHtml(content) {
  if (typeof content !== 'string' || !content) return { suspicious: false };
  const html = content.slice(0, 400_000);

  const hasPasswordInput = /<input[^>]+type\s*=\s*["']?password/i.test(html);
  if (!hasPasswordInput) return { suspicious: false };

  // A password form whose action points off-site is credential harvesting.
  for (const match of html.matchAll(/<form[^>]*\baction\s*=\s*["']([^"']+)["']/gi)) {
    const action = match[1].trim();
    if (!action || action.startsWith('#') || action.startsWith('javascript:')) continue;
    if (/^(mailto|tel):/i.test(action)) continue;
    const host = hostOf(action);
    if (host && !OWN_HOST.test(host)) {
      return { suspicious: true, reason: `password form posts to ${host}` };
    }
  }

  // A password field with no action at all, but the page rewrites itself to a
  // third-party domain, is the other common kit.
  const redirect = html.match(/<meta[^>]+http-equiv\s*=\s*["']?refresh[^>]*content\s*=\s*["'][^"']*url=([^"'>\s]+)/i);
  if (redirect) {
    const host = hostOf(redirect[1]);
    if (host && !OWN_HOST.test(host)) {
      return { suspicious: true, reason: `password page redirects to ${host}` };
    }
  }

  // Fake trust badges are the tell-tale of registrar/bank impersonation.
  const badge = html.match(/\b(DigiCert|VeriSign|Norton Secured|McAfee SECURE|Trustwave|GeoTrust)\b/i);
  if (badge) {
    const domains = [...html.matchAll(/\b([a-z0-9-]{2,}\.(?:com|net|co|io|org|xyz|top|site))\b/gi)]
      .map((m) => m[1].toLowerCase())
      .filter((domain) => !/openanthropic\.com$/i.test(domain));
    const unique = [...new Set(domains)];
    if (unique.length > 60) {
      return { suspicious: true, reason: `${badge[0]} badge with ${unique.length} foreign domains` };
    }
  }

  return { suspicious: false };
}

export const SUSPICIOUS_UPLOAD_REPLY =
  'This upload was withheld automatically because it looks like a credential page. Email 1400875096@qq.com if this is a mistake.';
