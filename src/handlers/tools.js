import { I18N, resolveLang } from '../i18n.js';
import { getCurrentUser } from '../auth.js';
import { renderDocument } from '../ui/render-document.js';
import { breadcrumbs, renderNav, accountActionHtml } from '../ui/theme.js';
import { notFoundPage } from './seo.js';

const BASE_URL = 'https://openanthropic.com';

const TOOLS_CSS = `
.tools-main { max-width: 1120px; margin: 0 auto; padding: clamp(40px, 7vw, 76px) var(--space-5) var(--space-16); }
.tools-hero { max-width: 720px; margin-bottom: var(--space-8); }
.tools-kicker { color: var(--color-terracotta); font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 var(--space-2); }
.tools-title { font-family: var(--font-display); font-size: clamp(34px, 5.5vw, 56px); line-height: 1.04; letter-spacing: -.035em; margin: 0 0 var(--space-3); }
.tools-lead { color: var(--color-text-secondary); font-size: 16px; line-height: 1.7; margin: 0; }
.tools-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }
.tool-card { display: flex; flex-direction: column; min-width: 0; padding: var(--space-5); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); box-shadow: var(--shadow-card); text-decoration: none; color: inherit; transition: transform var(--duration-fast) ease, box-shadow var(--duration-fast) ease; }
.tool-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-card-hover); }
.tool-card-kicker { color: var(--color-terracotta); font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 8px; }
.tool-card h2 { font-family: var(--font-display); font-size: 23px; line-height: 1.15; margin: 0 0 8px; }
.tool-card p { flex: 1; color: var(--color-text-secondary); font-size: 13.5px; line-height: 1.65; margin: 0 0 16px; }
.tool-card-cta { color: var(--color-link); font-size: 13px; font-weight: 700; }
.tool-shell { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; margin: var(--space-6) 0 var(--space-8); }
.tool-panel { padding: var(--space-5); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); box-shadow: var(--shadow-card); }
.tool-preview { padding: var(--space-5); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface-2); min-width: 0; }
.tool-preview-label { margin: 0 0 10px; color: var(--color-text-tertiary); font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.tool-field { display: block; margin-bottom: var(--space-3); }
.tool-field span { display: block; color: var(--color-text-secondary); font-size: 12px; font-weight: 700; margin-bottom: 5px; }
.tool-field input, .tool-field textarea, .tool-field select { width: 100%; min-height: 40px; padding: 9px 11px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-md); background: var(--color-input); color: var(--color-text); font: inherit; font-size: 13px; box-sizing: border-box; }
.tool-field textarea { min-height: 120px; resize: vertical; }
.tool-field input:focus, .tool-field textarea:focus { outline: none; border-color: var(--color-accent); box-shadow: var(--shadow-glow); }
.tool-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: var(--space-4); }
.tool-actions .btn { min-height: 38px; font-size: 12.5px; cursor: pointer; }
.tool-status { min-height: 18px; margin: 10px 0 0; color: var(--color-accent-strong); font-size: 12px; }
.tool-status.error { color: var(--color-danger); }
.tool-code { margin: 0; padding: 14px; max-height: 300px; overflow: auto; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: #171410; color: #f4efe4; font: 12px/1.6 var(--font-mono); white-space: pre-wrap; word-break: break-word; }
.tool-preview-frame { width: 100%; height: 360px; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: #fff; }
.tool-result-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.tool-result-pill { display: inline-flex; align-items: center; min-height: 28px; padding: 0 10px; border-radius: var(--radius-pill); background: var(--color-fill); color: var(--color-text-secondary); font-size: 12px; font-weight: 700; }
.tool-result-pill.pass { background: rgba(79,107,82,.13); color: var(--color-accent-strong); }
.tool-result-pill.fail { background: var(--error-bg); color: var(--color-danger); }
.og-card { overflow: hidden; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: #fff; color: #1c1a17; box-shadow: var(--shadow-card); }
.og-image { display: flex; align-items: center; justify-content: center; aspect-ratio: 1.91 / 1; overflow: hidden; background: linear-gradient(135deg, #efe8dc, #d9cbb8); color: #7a6d5c; font: 700 13px var(--font-sans); }
.og-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
.og-body { padding: 14px 16px 16px; }
.og-domain { display: block; color: #6b6358; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; margin-bottom: 5px; }
.og-title { display: block; font-size: 16px; line-height: 1.3; margin-bottom: 5px; }
.og-desc { color: #5e574d; font-size: 13px; line-height: 1.45; margin: 0; }
.contrast-preview { padding: 22px; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); margin-bottom: 14px; }
.contrast-preview strong { display: block; font-size: 25px; line-height: 1.2; margin-bottom: 6px; }
.contrast-preview p { margin: 0; font-size: 14px; line-height: 1.5; }
.contrast-ratio { font-family: var(--font-display); font-size: clamp(34px, 6vw, 52px); line-height: 1; margin: 0 0 8px; }
.tools-content { max-width: 760px; }
.tools-content h2 { font-family: var(--font-display); font-size: clamp(24px, 4vw, 32px); line-height: 1.15; margin: var(--space-8) 0 var(--space-3); }
.tools-content p, .tools-content li { color: var(--color-text-secondary); font-size: 15px; line-height: 1.75; }
.tools-content ul, .tools-content ol { padding-left: 22px; }
.tools-content details { padding: 14px 0; border-top: 1px solid var(--color-hairline); }
.tools-content summary { cursor: pointer; color: var(--color-text); font-size: 14px; font-weight: 700; }
.tools-content details p { margin: 8px 0 0; }
.tool-cta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; margin-top: var(--space-8); padding: var(--space-5); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface-2); }
.tool-cta strong { display: block; font-family: var(--font-display); font-size: 22px; margin-bottom: 4px; }
.tool-cta p { margin: 0; font-size: 13px; color: var(--color-text-secondary); }
.tool-cta-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.tool-related { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: var(--space-6); padding-top: var(--space-4); border-top: 1px solid var(--color-hairline); }
.tool-related a { color: var(--color-link); font-size: 13px; font-weight: 700; text-decoration: none; }
.tool-related a:hover { text-decoration: underline; }
.tools-note { margin-top: var(--space-5); color: var(--color-text-tertiary); font-size: 12.5px; line-height: 1.6; }
@media (max-width: 820px) { .tool-shell { grid-template-columns: 1fr; } }
@media (max-width: 640px) { .tools-grid { grid-template-columns: 1fr; } .tools-main { padding-left: var(--space-4); padding-right: var(--space-4); } .tool-panel, .tool-preview { padding: var(--space-4); } }
`;
const TOOL_LIST = [
  {
    slug: 'html-viewer',
    href: '/html-viewer',
    name: 'HTML Viewer & Device Preview',
    nameZh: 'HTML 在线预览与设备检查',
    kicker: 'Preview & check',
    kickerZh: '预览与检查',
    desc: 'Paste HTML, preview it on desktop, tablet and phone widths, and check title, meta description, Open Graph, H1 and image alt text before publishing.',
    descZh: '粘贴 HTML，在桌面、平板和手机宽度下预览，并在发布前检查 title、description、Open Graph、H1 和图片 alt。',
  },
  {
    slug: 'markdown-to-html',
    href: '/tools/markdown-to-html',
    name: 'Markdown to HTML',
    nameZh: 'Markdown 转 HTML',
    kicker: 'Convert',
    kickerZh: '转换',
    desc: 'Turn Markdown notes into a complete, copy-ready HTML fragment with a live preview. Everything runs in your browser.',
    descZh: '把 Markdown 笔记转成可复制的 HTML 片段，带实时预览，全程在浏览器本地运行。',
  },
];

const TOOLS = {
  'markdown-to-html': {
    title: 'Markdown to HTML Converter — Free Online | Oh My Share',
    description: 'Convert Markdown to clean HTML in your browser. Live preview, headings, lists, links, code blocks and emphasis. No signup or upload required.',
    h1: 'Markdown to HTML',
    lead: 'Write or paste Markdown and copy clean HTML. A live preview shows the result while you type.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-md-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Markdown</span><textarea data-md-input rows="14" spellcheck="false"># Weekly AI page

A small **report** for the team.

- Paste generated HTML
- Preview it in the browser
- Publish it as a link

> One link is easier than an attachment.

\`\`\`js
console.log('hello');
\`\`\`

[Open Oh My Share](https://openanthropic.com/)</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-md-copy>Copy HTML</button>
      <button type="button" class="btn" data-md-reset>Reset</button>
    </div>
    <p class="tool-status" data-md-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Live preview</p>
    <iframe class="tool-preview-frame" data-md-preview sandbox="" title="Markdown preview"></iframe>
    <p class="tool-preview-label" style="margin-top:18px">HTML output</p>
    <pre class="tool-code" data-md-output></pre>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-md-tool]');
  if (!root) return;
  const input = root.querySelector('[data-md-input]');
  const preview = root.querySelector('[data-md-preview]');
  const output = root.querySelector('[data-md-output]');
  const status = root.querySelector('[data-md-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const initial = input.value;
  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inline(text) {
    let s = escapeHtml(text);
    s = s.replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) => {
      const safe = /^(https?:|mailto:|#|\/)/i.test(href) ? href : '#';
      return '<a href="' + safe + '" rel="noopener">' + label + '</a>';
    });
    return s;
  }
  function convert(markdown) {
    const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
    const html = [];
    let codeFence = false;
    let codeLines = [];
    let listType = '';
    const closeList = () => { if (listType) { html.push('</' + listType + '>'); listType = ''; } };
    const openList = (type) => { if (listType !== type) { closeList(); listType = type; html.push('<' + type + '>'); } };
    for (const line of lines) {
      if (/^\s*\x60\x60\x60/.test(line)) {
        if (codeFence) { html.push('<pre><code>' + codeLines.join('\n') + '</code></pre>'); codeLines = []; codeFence = false; }
        else { closeList(); codeFence = true; codeLines = []; }
        continue;
      }
      if (codeFence) { codeLines.push(escapeHtml(line)); continue; }
      if (!line.trim()) { closeList(); continue; }
      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) { closeList(); const level = heading[1].length; html.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>'); continue; }
      if (/^(-{3,}|\*{3,})$/.test(line.trim())) { closeList(); html.push('<hr>'); continue; }
      const quote = line.match(/^>\s?(.*)$/);
      if (quote) { closeList(); html.push('<blockquote>' + inline(quote[1]) + '</blockquote>'); continue; }
      const bullet = line.match(/^\s*[-*+]\s+(.+)$/);
      if (bullet) { openList('ul'); html.push('<li>' + inline(bullet[1]) + '</li>'); continue; }
      const ordered = line.match(/^\s*\d+\.\s+(.+)$/);
      if (ordered) { openList('ol'); html.push('<li>' + inline(ordered[1]) + '</li>'); continue; }
      closeList();
      html.push('<p>' + inline(line.trim()) + '</p>');
    }
    if (codeFence) html.push('<pre><code>' + codeLines.join('\n') + '</code></pre>');
    closeList();
    return html.join('\n');
  }
  function update() {
    const html = convert(input.value);
    output.textContent = html;
    preview.srcdoc = '<!doctype html><meta charset="utf-8"><style>body{font:15px/1.65 system-ui,sans-serif;color:#1c1a17;margin:18px;max-width:680px}code{font-family:ui-monospace,monospace;background:#f3eee5;padding:2px 5px;border-radius:4px}pre{background:#171410;color:#f4efe4;padding:12px;border-radius:8px;overflow:auto}blockquote{border-left:3px solid #a34d2c;margin-left:0;padding-left:12px;color:#5e574d}a{color:#7b3b20}</style>' + html;
    status.textContent = html ? (zh ? 'HTML 已更新。' : 'HTML regenerated.') : (zh ? '输入一些 Markdown 开始。' : 'Write some Markdown to start.');
    status.classList.remove('error');
  }
  input.addEventListener('input', update);
  root.querySelector('[data-md-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = zh ? '已复制 HTML。' : 'HTML copied.'; status.classList.remove('error'); }
    catch { status.textContent = zh ? '复制失败，请手动选择 HTML。' : 'Copy failed — select the HTML manually.'; status.classList.add('error'); }
  });
  root.querySelector('[data-md-reset]').addEventListener('click', () => { input.value = initial; update(); });
  update();
})();`,
    content: `<h2>What this tool does</h2>
<p>Markdown is quick to write; browsers want HTML. This converter turns headings, emphasis, lists, block quotes, fenced code blocks and links into a clean HTML fragment you can paste into a page, email template or article.</p>
<h2>How to use it</h2>
<ol>
  <li>Paste your Markdown into the left panel, or edit the sample.</li>
  <li>Check the live preview.</li>
  <li>Copy the HTML output and place it in your page body.</li>
</ol>
<h2>What is supported</h2>
<p>Headings (<code>#</code> to <code>######</code>), bold, italic, inline code, fenced code blocks, unordered and ordered lists, block quotes, horizontal rules and links. Raw HTML is escaped rather than rendered, which keeps pasted content predictable.</p>
<h2>FAQ</h2>
<details><summary>Does my Markdown leave the browser?</summary><p>No. Conversion happens locally in your browser. Nothing is uploaded unless you choose to publish the result separately.</p></details>
<details><summary>Can I paste the output into a then-published page?</summary><p>Yes. Copy the fragment into the body of an HTML file, then paste that file into Oh My Share or publish it through the MCP server.</p></details>`,
  },
};

const TOOLS_ZH = {
  'markdown-to-html': {
    title: 'Markdown 转 HTML — 免费在线转换 | Oh My Share',
    description: '在浏览器中把 Markdown 转成干净的 HTML。支持标题、列表、链接、代码块和强调，带实时预览，无需注册或上传。',
    h1: 'Markdown 转 HTML',
    lead: '输入或粘贴 Markdown，复制干净的 HTML；实时预览会随着输入同步更新。',
    toolHtml: `<div class="tool-shell" data-md-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Markdown</span><textarea data-md-input rows="14" spellcheck="false"># 每周 AI 页面

一份给团队的**小报告**。

- 粘贴生成的 HTML
- 在浏览器里预览
- 发布成链接

&gt; 一条链接比附件更方便。

\`\`\`js
console.log('hello');
\`\`\`

[打开 Oh My Share](https://openanthropic.com/)</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-md-copy>复制 HTML</button>
      <button type="button" class="btn" data-md-reset>重置</button>
    </div>
    <p class="tool-status" data-md-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">实时预览</p>
    <iframe class="tool-preview-frame" data-md-preview sandbox="" title="Markdown 预览"></iframe>
    <p class="tool-preview-label" style="margin-top:18px">HTML 输出</p>
    <pre class="tool-code" data-md-output></pre>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>Markdown 写起来快，浏览器需要的是 HTML。这个转换器把标题、强调、列表、引用、代码块和链接转成干净的 HTML 片段，可以直接粘到页面、邮件模板或文章里。</p>
<h2>怎么用</h2>
<ol>
  <li>把 Markdown 粘贴到左侧，或者直接修改示例。</li>
  <li>检查实时预览。</li>
  <li>复制 HTML 输出，放到页面正文里。</li>
</ol>
<h2>支持哪些语法</h2>
<p>标题（<code>#</code> 到 <code>######</code>）、粗体、斜体、行内代码、围栏代码块、无序和有序列表、引用、分割线和链接。原始 HTML 会被转义而不会渲染，粘贴内容更可控。</p>
<h2>常见问题</h2>
<details><summary>我的 Markdown 会离开浏览器吗？</summary><p>不会。转换在浏览器本地完成，除非你之后主动发布，否则不会上传任何内容。</p></details>
<details><summary>输出的片段可以放进要发布的页面吗？</summary><p>可以。把片段复制到 HTML 文件的 body 里，再把文件粘贴到 Oh My Share，或者通过 MCP 发布。</p></details>`,
  },
};

function getToolCopy(slug, lang) {
  const base = TOOLS[slug];
  if (!base) return null;
  return lang === 'zh' && TOOLS_ZH[slug]
    ? { ...base, ...TOOLS_ZH[slug] }
    : base;
}

function renderRelated(slug, lang) {
  return TOOL_LIST
    .filter((tool) => tool.slug !== slug)
    .map((tool) => `<a href="${tool.href}">${lang === 'zh' ? tool.nameZh : tool.name}</a>`)
    .join('\n      ');
}

const INDEX_COPY = {
  en: {
    title: 'Free HTML Viewer & Publishing Tools | Oh My Share',
    description: 'Preview HTML at desktop, tablet and phone widths with publishing checks, or convert Markdown to clean HTML. Free browser tools, no signup.',
    kicker: 'Publishing utilities',
    h1: 'Preview, check and publish the page.',
    lead: 'Two tools that stay useful after the first click: a live HTML viewer with responsive checks, and a Markdown-to-HTML converter. Everything runs locally in your browser.',
    note: 'No account is required. Sign in only when you want to keep links, publish to the gallery or claim a custom URL.',
    cta: 'Open tool →',
    breadcrumb: 'Tools',
    schemaName: 'HTML preview and publishing tools',
    schemaDescription: 'Browser-based tools for previewing, checking and preparing web pages before publishing.',
  },
  zh: {
    title: '免费 HTML 在线预览与发布工具 | Oh My Share',
    description: '在桌面、平板和手机宽度预览 HTML 并检查发布项，或把 Markdown 转成干净的 HTML。浏览器本地运行，免费、无需注册。',
    kicker: '发布工具',
    h1: '预览、检查，再发布。',
    lead: '只保留两个会反复用到的工具：带响应式检查和发布前检查的 HTML 预览器，以及 Markdown 转 HTML。全部在浏览器本地运行。',
    note: '使用这些工具不需要账号。只有想保存链接、发布到广场或领取自定义链接时才需要登录。',
    cta: '打开工具 →',
    breadcrumb: '工具',
    schemaName: 'HTML 预览与发布工具',
    schemaDescription: '用于发布前预览、检查和准备网页的浏览器本地工具。',
  },
};

function renderToolsIndex(request, viewer, lang) {
  const langKey = lang === 'zh' ? 'zh' : 'en';
  const copy = INDEX_COPY[langKey];
  const altLang = langKey === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    langKey,
    '/tools',
    `<a class="lang-switch" href="/tools?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>${accountActionHtml(I18N[langKey], viewer)}`
  );
  const cards = TOOL_LIST.map((tool) => `<a class="tool-card" href="${tool.href}">
    <span class="tool-card-kicker">${langKey === 'zh' ? tool.kickerZh : tool.kicker}</span>
    <h2>${langKey === 'zh' ? tool.nameZh : tool.name}</h2>
    <p>${langKey === 'zh' ? tool.descZh : tool.desc}</p>
    <span class="tool-card-cta">${copy.cta}</span>
  </a>`).join('\n  ');
  const html = renderDocument({
    lang: langKey,
    title: copy.title,
    description: copy.description,
    canonical: `${BASE_URL}/tools`,
    hreflangPath: '/tools',
    breadcrumbs: [{ name: copy.breadcrumb, path: '/tools' }],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: copy.schemaName,
      description: copy.schemaDescription,
      url: `${BASE_URL}/tools`,
      isPartOf: { '@type': 'WebSite', name: 'Oh My Share', url: BASE_URL },
    },
    og: true,
    twitter: true,
    styles: [TOOLS_CSS],
    nav,
    body: `<main class="tools-main">
  <header class="tools-hero">
    <p class="tools-kicker">${copy.kicker}</p>
    <h1 class="tools-title">${copy.h1}</h1>
    <p class="tools-lead">${copy.lead}</p>
  </header>
  <div class="tools-grid">
  ${cards}
  </div>
  <p class="tools-note">${copy.note}</p>
</main>`,
  });
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300, stale-while-revalidate=600', Vary: 'Accept-Language, Cookie' },
  });
}

export async function handleToolsIndex(request, env) {
  const viewer = await getCurrentUser(request, env);
  return renderToolsIndex(request, viewer, resolveLang(request));
}

export async function handleToolPage(request, env, slug) {
  const baseTool = TOOLS[slug];
  const lang = resolveLang(request) === 'zh' ? 'zh' : 'en';
  const viewer = await getCurrentUser(request, env);
  if (!baseTool) {
    return new Response(notFoundPage(lang, viewer), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
  const tool = getToolCopy(slug, lang);
  const canonical = `${BASE_URL}/tools/${slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.h1,
    url: canonical,
    description: tool.description,
    applicationCategory: tool.category,
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isPartOf: { '@type': 'WebSite', name: 'Oh My Share', url: BASE_URL },
  };
  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [],
  };
  const faqMatches = [...tool.content.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)];
  if (faqMatches.length) {
    jsonLdFaq.mainEntity = faqMatches.map((match) => ({
      '@type': 'Question',
      name: match[1].replace(/<[^>]+>/g, ''),
      acceptedAnswer: { '@type': 'Answer', text: match[2].replace(/<[^>]+>/g, '') },
    }));
  }
  const zh = lang === 'zh';
  const altLang = zh ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '/tools',
    `<a class="lang-switch" href="/tools/${slug}?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>${accountActionHtml(I18N[lang], viewer)}`
  );
  const html = renderDocument({
    lang,
    title: tool.title,
    description: tool.description,
    canonical,
    hreflangPath: `/tools/${slug}`,
    breadcrumbs: [{ name: zh ? '工具' : 'Tools', path: '/tools' }, { name: tool.h1, path: `/tools/${slug}` }],
    jsonLd: [jsonLd, jsonLdFaq.mainEntity.length ? jsonLdFaq : null].filter(Boolean),
    og: true,
    twitter: true,
    styles: [TOOLS_CSS],
    nav,
    body: `<main class="tools-main">
  <header class="tools-hero">
    <p class="tools-kicker">${zh ? '免费浏览器工具' : 'Free browser tool'}</p>
    <h1 class="tools-title">${tool.h1}</h1>
    <p class="tools-lead">${tool.lead}</p>
  </header>
  ${tool.toolHtml}
  <p class="tools-note">${zh ? '使用这个工具不需要账号。所有内容都在浏览器本地处理；只有想保存链接、发布到广场或领取自定义链接时才需要登录。' : 'No account is required to use this tool. Everything runs locally in your browser; sign in only when you want to keep links, publish to the gallery or claim a custom URL.'}</p>
  <div class="tools-content">
    ${tool.content}
    <div class="tool-cta">
      <div>
        <strong>${zh ? '准备好发布这个页面了吗？' : 'Ready to publish the page?'}</strong>
        <p>${zh ? '粘贴 HTML，或让 AI Agent 直接上传。匿名链接有效 7 天；注册账号可享完整权益。' : 'Paste HTML or ask your AI agent to upload it. Anonymous links work for 7 days; registered accounts unlock full benefits.'}</p>
      </div>
      <div class="tool-cta-actions">
        <a class="btn btn-primary" href="/?utm_source=tools&amp;utm_medium=cta&amp;utm_campaign=${slug}">${zh ? '用 Oh My Share 发布' : 'Publish on Oh My Share'}</a>
        <a class="btn" href="/mcp-guide">${zh ? '使用 MCP' : 'Use MCP'}</a>
      </div>
    </div>
    <nav class="tool-related" aria-label="${zh ? '相关工具' : 'Related tools'}">
      ${renderRelated(slug, lang)}
      <a href="/tools">${zh ? '全部工具' : 'All tools'}</a>
    </nav>
  </div>
</main>`,
    scripts: [baseTool.script],
  });
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300, stale-while-revalidate=600', Vary: 'Accept-Language, Cookie' },
  });
}

export const TOOL_SLUGS = Object.keys(TOOLS);
