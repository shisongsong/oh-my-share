import { I18N, resolveLang } from '../i18n.js';
import { getCurrentUser } from '../auth.js';
import { renderDocument } from '../ui/render-document.js';
import { renderNav, accountActionHtml } from '../ui/theme.js';
import { TEMPLATES } from '../templates.js';

const BASE_URL = 'https://openanthropic.com';

const COPY = {
  zh: {
    kicker: '从模板开始',
    title: '模板库',
    lead: '不用从空白页开始。选一个结构，替换文字，几分钟内发布自己的 HTML 页面。',
    use: '使用这个模板',
    view: '全屏预览',
    copy: '模板包含完整 HTML、样式和示例内容，发布后可以继续编辑。',
    preview: '模板预览',
    note: '所有模板都是普通 HTML，不依赖构建工具。打开后会进入编辑器，代码已预填。',
    count: '3 个模板',
  },
  en: {
    kicker: 'Start with a template',
    title: 'Templates',
    lead: 'Skip the blank page. Pick a structure, replace the copy, and publish your own HTML page in minutes.',
    use: 'Use this template',
    view: 'Open preview',
    copy: 'Each template includes complete HTML, styles and example content. Edit it after publishing.',
    preview: 'Template preview',
    note: 'Everything is plain HTML with no build step. Opening a template pre-fills the editor.',
    count: '3 templates',
  },
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TEMPLATES_CSS = `
.tpl-main { max-width: 1120px; margin: 0 auto; padding: clamp(40px, 7vw, 76px) var(--space-5) var(--space-16); }
.tpl-head { max-width: 720px; margin-bottom: var(--space-8); }
.tpl-kicker { color: var(--color-terracotta); font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 var(--space-2); }
.tpl-title { font-family: var(--font-display); font-size: clamp(34px, 5.5vw, 58px); line-height: 1; letter-spacing: -.035em; margin: 0 0 var(--space-3); }
.tpl-lead { color: var(--color-text-secondary); font-size: 16px; line-height: 1.7; margin: 0; }
.tpl-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }
.tpl-card { display: flex; flex-direction: column; min-width: 0; padding: 10px; border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); box-shadow: var(--shadow-card); }
.tpl-frame { position: relative; height: 260px; container-type: inline-size; overflow: hidden; border: 1px solid var(--color-hairline); border-radius: 13px; background: var(--color-surface-2); }
.tpl-frame iframe { width: 333cqw; height: 867px; border: 0; transform: scale(.3); transform-origin: 0 0; pointer-events: none; }
.tpl-frame::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 54%, rgba(28,26,23,.10)); pointer-events: none; }
.tpl-kicker-small { margin: 14px 4px 4px; color: var(--color-text-tertiary); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; }
.tpl-card h2 { margin: 0 4px 5px; font-family: var(--font-display); font-size: 21px; line-height: 1.2; }
.tpl-card p { flex: 1; margin: 0 4px 12px; color: var(--color-text-secondary); font-size: 13px; line-height: 1.6; }
.tpl-actions { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 4px 4px; }
.tpl-actions .btn { min-height: 36px; }
.tpl-actions .btn-outline { text-decoration: none; }
.tpl-note { margin-top: var(--space-6); padding-top: var(--space-5); border-top: 1px solid var(--color-hairline); color: var(--color-text-tertiary); font-size: 12.5px; line-height: 1.6; }
@media (max-width: 900px) { .tpl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 620px) { .tpl-grid { grid-template-columns: 1fr; } .tpl-frame { height: 210px; } }
`;

export async function handleTemplatesPage(request, env) {
  const lang = resolveLang(request);
  const t = I18N[lang] || I18N.en;
  const copy = COPY[lang] || COPY.en;
  const viewer = await getCurrentUser(request, env);
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '/templates',
    `<a class="lang-switch" href="/templates?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>
      ${accountActionHtml(t, viewer)}`
  );

  const cards = Object.entries(TEMPLATES).map(([key, template]) => {
    const title = template.title[lang] || template.title.en;
    const desc = template.desc[lang] || template.desc.en;
    return `<article class="tpl-card">
  <div class="tpl-frame"><iframe title="${esc(copy.preview)}: ${esc(title)}" sandbox="" loading="lazy" srcdoc="${esc(template.html)}"></iframe></div>
  <div class="tpl-kicker-small">${esc(copy.preview)}</div>
  <h2>${esc(title)}</h2>
  <p>${esc(desc)}</p>
  <div class="tpl-actions">
    <a class="btn" href="/?template=${encodeURIComponent(key)}&amp;utm_source=templates">${esc(copy.use)}</a>
    <a class="btn btn-outline" href="/templates/${encodeURIComponent(key)}" target="_blank" rel="noopener">${esc(copy.view)}</a>
  </div>
</article>`;
  }).join('');

  const body = `<main class="tpl-main">
  <header class="tpl-head">
    <p class="tpl-kicker">${esc(copy.kicker)}</p>
    <h1 class="tpl-title">${esc(copy.title)}</h1>
    <p class="tpl-lead">${esc(copy.lead)}</p>
  </header>
  <div class="tpl-grid">${cards}</div>
  <p class="tpl-note">${esc(copy.note)}</p>
</main>`;

  const html = renderDocument({
    lang,
    title: `${copy.title} - Oh My Share`,
    description: copy.lead,
    canonical: `${BASE_URL}/templates`,
    hreflangPath: '/templates',
    og: true,
    twitter: true,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: copy.title,
      itemListElement: Object.entries(TEMPLATES).map(([key, template], index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: template.title[lang] || template.title.en,
        url: `${BASE_URL}/?template=${encodeURIComponent(key)}`,
      })),
    },
    styles: [TEMPLATES_CSS],
    nav,
    body,
  });

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      Vary: 'Accept-Language, Cookie',
    },
  });
}


export function handleTemplatePreview(key) {
  const template = TEMPLATES[key];
  if (!template) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(template.html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
