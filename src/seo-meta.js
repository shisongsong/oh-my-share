// SERP text shaping for user-generated pages.
//
// Gallery and community pages take their <title> and meta description from
// user content, which is wildly uneven: an art piece may have a 21-character
// caption and an emoji-only title, an article may have a paragraph. The weekly
// audit (scripts/seo-audit.js) flags both ends — 11 pages with a description
// too short to fill a SERP snippet, 7 too long to survive truncation — so this
// module produces a description that lands in the band the audit checks.
//
// Length is measured in UTF-16 units because that is what the audit (and the
// SERP) counts, but clipping walks code points so an emoji is never split into
// a broken surrogate pair.

// Audit thresholds: CJK 50..85, Latin 110..165. Aim inside both bands.
const BAND_CJK = { min: 55, max: 85 };
const BAND_LATIN = { min: 115, max: 160 };
const CJK = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;

export function bandFor(text) {
  return CJK.test(String(text || '')) ? BAND_CJK : BAND_LATIN;
}

function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

/** Clip to `max` UTF-16 units without splitting a surrogate pair. */
export function clipText(text, max) {
  const value = String(text ?? '');
  if (value.length <= max) return value;
  let out = '';
  for (const char of value) {
    if (out.length + char.length > Math.max(1, max - 1)) break;
    out += char;
  }
  return `${out.trimEnd()}…`;
}

// Two distinct fillers: one is not always enough to reach the band when the
// author wrote a two-word caption, and repeating the same sentence reads worse
// than adding a second, different one.
const FILLER = {
  zh: [
    ' 在 Oh My Share 查看在线预览与更多作品。',
    ' 上传 HTML、代码或单页站点，生成任何人都能打开的分享链接。',
  ],
  en: [
    ' View the live preview and more HTML creations on Oh My Share.',
    ' Upload HTML, code or a single-page site and share a link anyone can open.',
  ],
};

/**
 * Build a meta description inside the SERP band.
 *
 * Clipping can remove the only dense-script character, which flips the band
 * from 55..85 to 115..160. The loop therefore re-checks the text it is actually
 * shipping, instead of trusting the band it started with.
 *
 * @param {{primary?: string, extras?: string[], lang?: 'zh'|'en'}} input
 * @returns {string}
 */
export function fitMetaDescription({ primary, extras = [], lang = 'en' }) {
  const candidates = [primary, ...extras].map(clean).filter(Boolean);
  const first = candidates[0] || '';
  const used = new Set();
  let text = first || (lang === 'zh' ? FILLER.zh[0] : FILLER.en[0]).trim();

  for (let step = 0; step < 8; step += 1) {
    const band = bandFor(text);
    if (text.length > band.max) {
      text = clipText(text, band.max);
      continue;
    }
    if (text.length >= band.min) break;
    // Pad in the script of the text we are shipping right now: mixing scripts
    // mid-pad flips the band and makes the length target oscillate.
    const fillers = band.min === BAND_CJK.min ? FILLER.zh : FILLER.en;
    const pool = [...candidates.slice(1), ...fillers].map(clean).filter(Boolean);
    const piece = pool.find((value) => !used.has(value));
    if (!piece) break;
    used.add(piece);
    text = `${text} ${piece}`;
  }

  return clipText(text, bandFor(text).max);
}

/**
 * Fit a page title into the SERP width for its script, leaving room for the
 * " | Oh My Share" suffix.
 */
export function fitTitle(text, suffixLength = 0) {
  const value = String(text ?? '');
  const band = bandFor(value);
  const budget = Math.max(8, (band.max === BAND_CJK.max ? 40 : 62) - suffixLength);
  return clipText(value, budget);
}
