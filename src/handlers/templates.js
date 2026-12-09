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
    lead: '三种完全不同的视觉方向。选一个结构，复制提示词给你的 AI，让 AI 按你的内容和风格改造，再一键发布。你不用自己改 HTML。',
    copyPrompt: '复制 AI 定制提示词',
    copiedPrompt: '提示词已复制',
    copyFailed: '复制失败，请手动选择',
    preview: '全屏预览',
    editDirect: '直接在编辑器打开',
    previewLabel: '模板预览',
    note: '提示词包含完整模板 HTML 和改造要求。粘贴给 Claude、Cursor 或其他 Agent，补上你的主题、受众和必须出现的内容即可。发布时可以让 Agent 调 Oh My Share MCP，也可以把生成的 HTML 粘回首页。',
    steps: [
      ['01', '选模板', '先看预览，确定页面结构。'],
      ['02', '复制提示词', '模板和改造要求会一起复制。'],
      ['03', '交给 AI', '补充你的项目和内容要求。'],
      ['04', '发布', '用 Agent 发布，或粘回首页。'],
    ],
  },
  en: {
    kicker: 'Start with a template',
    title: 'Templates',
    lead: 'Three deliberately different visual directions. Pick a structure, copy the prompt to your AI, let it rewrite the template around your content, then publish. You do not edit the HTML yourself.',
    copyPrompt: 'Copy AI prompt',
    copiedPrompt: 'Prompt copied',
    copyFailed: 'Copy failed — select it manually',
    preview: 'Open preview',
    editDirect: 'Open in editor',
    previewLabel: 'Template preview',
    note: 'The prompt includes the complete template HTML and editing requirements. Paste it into Claude, Cursor or another agent, add your topic, audience and must-have content, then publish. The agent can use the Oh My Share MCP, or you can paste the generated HTML back on the home page.',
    steps: [
      ['01', 'Pick a template', 'Preview the structure first.'],
      ['02', 'Copy the prompt', 'Template and requirements travel together.'],
      ['03', 'Brief your AI', 'Add your project and content constraints.'],
      ['04', 'Publish', 'Let the agent publish, or paste it back.'],
    ],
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
.tpl-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 0 0 var(--space-6); }
.tpl-step { padding: 12px 14px; border-top: 1px solid var(--color-hairline); }
.tpl-step b { display: block; color: var(--color-terracotta); font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .06em; margin-bottom: 5px; }
.tpl-step strong { display: block; font-size: 12.5px; margin-bottom: 2px; }
.tpl-step span { color: var(--color-text-tertiary); font-size: 11.5px; line-height: 1.45; }
.tpl-actions .btn { flex: 1 1 100%; }
.tpl-actions .btn-outline, .tpl-actions .tpl-editor-link { flex: 1 1 auto; }
.tpl-editor-link { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 0 10px; color: var(--color-text-tertiary); font-size: 11.5px; text-decoration: none; }
.tpl-editor-link:hover { color: var(--color-link); text-decoration: underline; }
.tpl-toast { position: fixed; left: 50%; bottom: 24px; z-index: 300; transform: translate(-50%, 12px); opacity: 0; pointer-events: none; padding: 10px 15px; border-radius: var(--radius-pill); background: var(--color-text); color: var(--paper); font-size: 13px; font-weight: 600; box-shadow: var(--shadow-modal); transition: opacity var(--duration-fast) ease, transform var(--duration-fast) ease; }
.tpl-toast.show { opacity: 1; transform: translate(-50%, 0); }
.tpl-toast.error { background: var(--color-danger); color: #fff; }
.tpl-note { margin-top: var(--space-6); padding-top: var(--space-5); border-top: 1px solid var(--color-hairline); color: var(--color-text-tertiary); font-size: 12.5px; line-height: 1.6; }
@media (max-width: 900px) { .tpl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .tpl-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 620px) { .tpl-grid { grid-template-columns: 1fr; } .tpl-frame { height: 210px; } .tpl-steps { grid-template-columns: 1fr; } .tpl-actions .btn { flex-basis: 100%; } }
`;

function buildTemplatePrompt(template, lang, title, desc, style) {
  const templateHtml = template.html;
  if (lang === 'zh') {
    return `你是一名资深前端设计师和 HTML 工程师。请基于下面的页面模板，帮我改造成可直接发布的单文件 HTML。

我的项目：
- 主题 / 产品：
- 目标读者：
- 必须出现的内容：
- 风格偏好：
- 使用语言：

改造要求：
1. 保留模板的结构和响应式布局，但替换所有示例文案和占位内容，例如 Your Product、Your Name、Week 42、12,480 等，不要留下明显的模板痕迹。
2. 输出一个完整、可直接打开的单文件 HTML；CSS 放在 <style> 中；不要依赖构建工具、外部框架或外部脚本。
3. 补全准确的 <title>、meta description、Open Graph、Twitter card、canonical 和适合页面的 JSON-LD；不要堆砌关键词，不要编造数据、客户案例或评价。
4. 保证移动端可读、按钮可点击、图片有 alt、颜色对比度足够。
5. 如果我的需求不足，先问我 1-3 个关键问题；不要自行编造我的业务信息。
6. 最后输出完整 HTML。如果当前环境有 Oh My Share MCP，请调用 upload 工具发布，并返回分享链接；否则告诉我把 HTML 粘贴到 https://openanthropic.com/ 发布。

参考 SEO 规范：https://openanthropic.com/seo-spec

模板：${title}
视觉方向：${style}
${desc}

----- TEMPLATE HTML START -----
${templateHtml}
----- TEMPLATE HTML END -----`;
  }
  return `You are a senior front-end designer and HTML engineer. Use the page template below to build a publish-ready single-file HTML page for my project.

My project:
- Topic / product:
- Target audience:
- Must-have content:
- Style direction:
- Language:

Requirements:
1. Keep the template's structure and responsive layout, but replace every example phrase and placeholder such as Your Product, Your Name, Week 42 and 12,480. The result must not look like a template.
2. Output one complete, directly openable HTML file. Put CSS in a <style> block; do not depend on a build step, external framework or external script.
3. Add accurate <title>, meta description, Open Graph, Twitter card, canonical and suitable JSON-LD. Do not keyword-stuff or invent data, customers or testimonials.
4. Keep it readable on mobile, make buttons usable, add alt text to images, and keep contrast accessible.
5. If my brief is incomplete, ask me 1-3 key questions first; do not invent my business details.
6. Output the full HTML at the end. If the current environment has the Oh My Share MCP, call the upload tool and return the share link; otherwise tell me to paste the HTML into https://openanthropic.com/.

SEO reference: https://openanthropic.com/seo-spec

Template: ${title}
Visual direction: ${style}
${desc}

----- TEMPLATE HTML START -----
${templateHtml}
----- TEMPLATE HTML END -----`;
}

const TEMPLATES_JS = String.raw`
(() => {
  const data = document.getElementById('template-prompts');
  const toast = document.querySelector('[data-copy-toast]');
  if (!data) return;
  let prompts = {};
  try { prompts = JSON.parse(data.textContent || '{}'); } catch { prompts = {}; }
  let timer = 0;

  function showToast(message, error) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle('error', !!error);
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      return copied;
    }
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy-template]');
    if (!button) return;
    const prompt = prompts[button.dataset.copyTemplate];
    if (!prompt) {
      showToast(button.dataset.copyFailed || 'Copy failed', true);
      return;
    }
    const copied = await copyText(prompt);
    showToast(copied ? (button.dataset.copied || 'Copied') : (button.dataset.copyFailed || 'Copy failed'), !copied);
    if (!copied) return;
    const original = button.textContent;
    button.textContent = button.dataset.copied || 'Copied';
    setTimeout(() => { button.textContent = original; }, 1600);
  });
})();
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

  const prompts = {};
  const cards = Object.entries(TEMPLATES).map(([key, template]) => {
    const title = template.title[lang] || template.title.en;
    const desc = template.desc[lang] || template.desc.en;
    const style = template.style[lang] || template.style.en;
    prompts[key] = buildTemplatePrompt(template, lang, title, desc, style);
    return `<article class="tpl-card">
  <div class="tpl-frame"><iframe title="${esc(copy.previewLabel)}: ${esc(title)}" sandbox="" loading="lazy" srcdoc="${esc(template.html)}"></iframe></div>
  <div class="tpl-kicker-small">${esc(style)}</div>
  <h2>${esc(title)}</h2>
  <p>${esc(desc)}</p>
  <div class="tpl-actions">
    <button class="btn" type="button" data-copy-template="${esc(key)}" data-copied="${esc(copy.copiedPrompt)}" data-copy-failed="${esc(copy.copyFailed)}">${esc(copy.copyPrompt)}</button>
    <a class="btn btn-outline" href="/templates/${encodeURIComponent(key)}" target="_blank" rel="noopener">${esc(copy.preview)}</a>
    <a class="tpl-editor-link" href="/?template=${encodeURIComponent(key)}&amp;utm_source=templates">${esc(copy.editDirect)}</a>
  </div>
</article>`;
  }).join('');
  const promptJson = JSON.stringify(prompts).replace(/</g, '\\u003c');
  const steps = copy.steps.map(([num, title, desc]) => `<div class="tpl-step"><b>${esc(num)}</b><strong>${esc(title)}</strong><span>${esc(desc)}</span></div>`).join('');

  const body = `<main class="tpl-main">
  <header class="tpl-head">
    <p class="tpl-kicker">${esc(copy.kicker)}</p>
    <h1 class="tpl-title">${esc(copy.title)}</h1>
    <p class="tpl-lead">${esc(copy.lead)}</p>
  </header>
  <div class="tpl-steps">${steps}</div>
  <div class="tpl-grid">${cards}</div>
  <p class="tpl-note">${esc(copy.note)}</p>
  <div class="tpl-toast" data-copy-toast role="status" aria-live="polite"></div>
  <script type="application/json" id="template-prompts">${promptJson}</script>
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
    scripts: [TEMPLATES_JS],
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
