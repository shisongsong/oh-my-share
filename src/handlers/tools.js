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
    slug: 'open-graph-preview',
    name: 'Open Graph Preview',
    nameZh: 'Open Graph 预览',
    kicker: 'Preview',
    kickerZh: '预览',
    desc: 'Check how your page looks in Slack, X, Discord and iMessage before you publish it. Generates the exact og: and twitter: tags.',
    descZh: '发布前检查页面在 Slack、X、Discord 和 iMessage 中的卡片效果，并生成 og: / twitter: 标签。',
  },
  {
    slug: 'utm-builder',
    name: 'UTM Builder',
    nameZh: 'UTM 链接生成器',
    kicker: 'Links',
    kickerZh: '链接',
    desc: 'Build a clean campaign URL with source, medium and campaign parameters. Copy it, then use it in your bio, newsletter or launch post.',
    descZh: '用 source、medium、campaign 等参数生成干净的追踪链接，复制到简介、newsletter 或发布帖里。',
  },
  {
    slug: 'markdown-to-html',
    name: 'Markdown to HTML',
    nameZh: 'Markdown 转 HTML',
    kicker: 'Convert',
    kickerZh: '转换',
    desc: 'Turn Markdown notes into a complete, copy-ready HTML fragment with a live preview. Everything runs in your browser.',
    descZh: '把 Markdown 笔记转成可复制的 HTML 片段，带实时预览，全程在浏览器本地运行。',
  },
  {
    slug: 'color-contrast-checker',
    name: 'Color Contrast Checker',
    nameZh: '颜色对比度检查',
    kicker: 'Accessibility',
    kickerZh: '无障碍',
    desc: 'Check any two colors against WCAG AA and AAA contrast targets, with a live text preview and pass/fail labels.',
    descZh: '检查任意两种颜色的 WCAG AA/AAA 对比度，带实时文字预览和通过/失败标签。',
  },
];

const TOOLS = {
  'open-graph-preview': {
    title: 'Open Graph Preview — Free OG Tag & Social Card Generator | Oh My Share',
    description: 'Free Open Graph preview and meta tag generator. See how your page looks on social platforms and copy the exact og: and twitter: tags.',
    h1: 'Open Graph Preview',
    lead: 'Paste a title, description and URL to see the social card before you publish. Copy the exact meta tags when it looks right.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-og-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Page URL</span><input data-og-url type="url" value="https://openanthropic.com/guides/share-ai-generated-html" placeholder="https://example.com/page"></label>
    <label class="tool-field"><span>Title</span><input data-og-title type="text" maxlength="120" value="Share AI-generated HTML in one link" placeholder="Page title"></label>
    <label class="tool-field"><span>Description</span><textarea data-og-desc maxlength="300" rows="3">Paste generated HTML, get a link, and send it anywhere. No signup required.</textarea></label>
    <label class="tool-field"><span>Image URL (optional)</span><input data-og-image type="url" value="" placeholder="https://example.com/og.png"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-og-copy>Copy meta tags</button>
      <button type="button" class="btn" data-og-reset>Reset</button>
    </div>
    <p class="tool-status" data-og-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Social preview</p>
    <div class="og-card" aria-live="polite">
      <div class="og-image" data-og-media><span data-og-fallback>Preview image</span></div>
      <div class="og-body">
        <span class="og-domain" data-og-domain>openanthropic.com</span>
        <strong class="og-title" data-og-preview-title></strong>
        <p class="og-desc" data-og-preview-desc></p>
      </div>
    </div>
    <p class="tool-preview-label" style="margin-top:18px">Generated tags</p>
    <pre class="tool-code" data-og-code></pre>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-og-tool]');
  if (!root) return;
  const q = (selector) => root.querySelector(selector);
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const url = q('[data-og-url]');
  const title = q('[data-og-title]');
  const desc = q('[data-og-desc]');
  const image = q('[data-og-image]');
  const media = q('[data-og-media]');
  const fallback = q('[data-og-fallback]');
  const domain = q('[data-og-domain]');
  const previewTitle = q('[data-og-preview-title]');
  const previewDesc = q('[data-og-preview-desc]');
  const code = q('[data-og-code]');
  const status = q('[data-og-status]');
  const defaults = { url: url.value, title: title.value, desc: desc.value, image: image.value };

  function escapeAttr(value) {
    return String(value || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function hostOf(value) {
    try { return new URL(value).hostname.replace(/^www\./, ''); } catch { return 'example.com'; }
  }
  function update() {
    const pageUrl = url.value.trim() || 'https://example.com/';
    const pageTitle = title.value.trim() || 'Your page title';
    const pageDesc = desc.value.trim();
    const imageUrl = image.value.trim();
    domain.textContent = hostOf(pageUrl);
    previewTitle.textContent = pageTitle;
    previewDesc.textContent = pageDesc || (zh ? '添加描述，让卡片展示更多上下文。' : 'Add a description to show more context in the card.');
    const oldImage = media.querySelector('img');
    if (oldImage) oldImage.remove();
    if (imageUrl) {
      const img = document.createElement('img');
      img.alt = '';
      img.src = imageUrl;
      img.onerror = () => { img.remove(); fallback.hidden = false; };
      fallback.hidden = true;
      media.appendChild(img);
    } else {
      fallback.hidden = false;
    }
    const lines = [
      '<meta property="og:type" content="website">',
      '<meta property="og:url" content="' + escapeAttr(pageUrl) + '">',
      '<meta property="og:title" content="' + escapeAttr(pageTitle) + '">',
    ];
    if (pageDesc) lines.push('<meta property="og:description" content="' + escapeAttr(pageDesc) + '">');
    if (imageUrl) lines.push('<meta property="og:image" content="' + escapeAttr(imageUrl) + '">');
    lines.push(
      '<meta name="twitter:card" content="' + (imageUrl ? 'summary_large_image' : 'summary') + '">',
      '<meta name="twitter:title" content="' + escapeAttr(pageTitle) + '">'
    );
    if (pageDesc) lines.push('<meta name="twitter:description" content="' + escapeAttr(pageDesc) + '">');
    if (imageUrl) lines.push('<meta name="twitter:image" content="' + escapeAttr(imageUrl) + '">');
    code.textContent = lines.join('\n');
  }
  [url, title, desc, image].forEach((input) => input.addEventListener('input', update));
  q('[data-og-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = zh ? '已复制 meta 标签。' : 'Meta tags copied.';
      status.classList.remove('error');
    } catch {
      status.textContent = zh ? '复制失败，请手动选择标签。' : 'Copy failed — select the tags manually.';
      status.classList.add('error');
    }
  });
  q('[data-og-reset]').addEventListener('click', () => {
    url.value = defaults.url;
    title.value = defaults.title;
    desc.value = defaults.desc;
    image.value = defaults.image;
    status.textContent = '';
    update();
  });
  update();
})();`,
    content: `<h2>What this tool does</h2>
<p>A link preview is the first thing people see when you share a page. Open Graph and Twitter Card tags tell Slack, X, Discord, iMessage, WhatsApp and search engines which title, description and image to show. This tool previews the card and generates the tags in one pass.</p>
<h2>How to use it</h2>
<ol>
  <li>Paste the page URL you plan to share.</li>
  <li>Add a title and a short description. Keep the title under 60 characters for the cleanest card.</li>
  <li>Add an absolute image URL if you have one (1200 × 630 is a safe size).</li>
  <li>Copy the generated tags into the page's <code>&lt;head&gt;</code> before publishing.</li>
</ol>
<h2>Why it matters for AI-generated pages</h2>
<p>Pages generated by Claude, ChatGPT or Cursor often ship with no Open Graph tags. They open fine in a browser, but links to them look empty in chat. Adding the tags takes one paste and makes the same page look finished everywhere it is shared.</p>
<h2>FAQ</h2>
<details><summary>Do I need an image for a good preview?</summary><p>No. The title and description still render. An image makes the card much larger and easier to notice, so use one when possible.</p></details>
<details><summary>Does this tool fetch my page?</summary><p>No. It runs entirely in your browser and builds the tags from the values you enter. Nothing is sent to a server.</p></details>
<details><summary>Where do I put the tags?</summary><p>Inside the page's <code>&lt;head&gt;</code> element, after the title and description. The generated block is ready to paste.</p></details>`,
  },
  'utm-builder': {
    title: 'UTM Builder — Free Campaign URL Generator | Oh My Share',
    description: 'Free UTM builder. Create a campaign URL with source, medium, campaign, term and content parameters, then copy it for newsletters, social posts or launches.',
    h1: 'UTM Builder',
    lead: 'Add campaign parameters to any URL without hand-editing query strings. Copy the finished link and use it in your next post.',
    category: 'BusinessApplication',
    toolHtml: `<div class="tool-shell" data-utm-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Destination URL</span><input data-utm-url type="url" value="https://openanthropic.com/templates" placeholder="https://example.com/page"></label>
    <label class="tool-field"><span>Source (utm_source)</span><input data-utm-source type="text" value="newsletter" placeholder="newsletter, x, reddit"></label>
    <label class="tool-field"><span>Medium (utm_medium)</span><input data-utm-medium type="text" value="email" placeholder="email, social, cpc"></label>
    <label class="tool-field"><span>Campaign (utm_campaign)</span><input data-utm-campaign type="text" value="launch" placeholder="launch, weekly-digest"></label>
    <label class="tool-field"><span>Term (utm_term, optional)</span><input data-utm-term type="text" placeholder="keyword"></label>
    <label class="tool-field"><span>Content (utm_content, optional)</span><input data-utm-content type="text" placeholder="button-a"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-utm-copy>Copy campaign URL</button>
      <button type="button" class="btn" data-utm-reset>Reset</button>
    </div>
    <p class="tool-status" data-utm-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Campaign URL</p>
    <pre class="tool-code" data-utm-output></pre>
    <div class="tool-result-row" data-utm-breakdown></div>
    <p class="tools-note">Use lowercase values and keep one source per link. Parameters are easier to group in analytics when the names stay consistent.</p>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-utm-tool]');
  if (!root) return;
  const q = (selector) => root.querySelector(selector);
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const fields = {
    url: q('[data-utm-url]'), source: q('[data-utm-source]'), medium: q('[data-utm-medium]'),
    campaign: q('[data-utm-campaign]'), term: q('[data-utm-term]'), content: q('[data-utm-content]')
  };
  const output = q('[data-utm-output]');
  const breakdown = q('[data-utm-breakdown]');
  const status = q('[data-utm-status]');
  const defaults = Object.fromEntries(Object.entries(fields).map(([key, el]) => [key, el.value]));
  function build() {
    let target;
    try { target = new URL(fields.url.value.trim()); } catch {
      output.textContent = zh ? '请输入有效的目标 URL（https://...）' : 'Enter a valid destination URL (https://...)';
      breakdown.textContent = '';
      status.textContent = zh ? '这个 URL 还无效。' : 'That URL is not valid yet.';
      status.classList.add('error');
      return;
    }
    if (!/^https?:$/.test(target.protocol)) {
      output.textContent = zh ? '只支持 http 和 https URL。' : 'Only http and https URLs are supported.';
      breakdown.textContent = '';
      status.textContent = zh ? '请使用 http:// 或 https:// 开头的 URL。' : 'Use an http:// or https:// URL.';
      status.classList.add('error');
      return;
    }
    const params = [
      ['utm_source', fields.source.value.trim()],
      ['utm_medium', fields.medium.value.trim()],
      ['utm_campaign', fields.campaign.value.trim()],
      ['utm_term', fields.term.value.trim()],
      ['utm_content', fields.content.value.trim()],
    ];
    for (const [key, value] of params) {
      if (value) target.searchParams.set(key, value);
      else target.searchParams.delete(key);
    }
    output.textContent = target.toString();
    breakdown.textContent = '';
    for (const [key, value] of params) {
      if (!value) continue;
      const pill = document.createElement('span');
      pill.className = 'tool-result-pill';
      pill.textContent = key.replace('utm_', '') + ': ' + value;
      breakdown.appendChild(pill);
    }
    status.textContent = zh ? '活动链接已生成。' : 'Campaign URL ready.';
    status.classList.remove('error');
  }
  Object.values(fields).forEach((field) => field.addEventListener('input', build));
  q('[data-utm-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.textContent);
      status.textContent = zh ? '已复制活动链接。' : 'Campaign URL copied.';
      status.classList.remove('error');
    } catch {
      status.textContent = zh ? '复制失败，请手动选择链接。' : 'Copy failed — select the URL manually.';
      status.classList.add('error');
    }
  });
  q('[data-utm-reset]').addEventListener('click', () => {
    for (const [key, value] of Object.entries(defaults)) fields[key].value = value;
    build();
  });
  build();
})();`,
    content: `<h2>What this tool does</h2>
<p>UTM parameters tell analytics which link brought a visitor to a page. This builder takes a destination URL and adds standard <code>utm_source</code>, <code>utm_medium</code> and <code>utm_campaign</code> values without changing the page itself.</p>
<h2>How to use it</h2>
<ol>
  <li>Paste the full destination URL, including <code>https://</code>.</li>
  <li>Choose a source and medium. Keep them consistent across a campaign.</li>
  <li>Add a campaign name, then optionally a term or content value for A/B tests.</li>
  <li>Copy the generated URL and use that exact link in your post, email or ad.</li>
</ol>
<h2>Common mistakes</h2>
<ul>
  <li>Using the same source for different channels makes attribution unreliable.</li>
  <li>Changing campaign names halfway through a launch splits the report.</li>
  <li>Adding UTMs to internal links can hide the original source in some analytics setups.</li>
</ul>
<h2>FAQ</h2>
<details><summary>Are UTM parameters case-sensitive?</summary><p>Different analytics tools differ, but most treat values consistently only when spelling and case match. Use lowercase values and define a small naming convention.</p></details>
<details><summary>Does this tool shorten my link?</summary><p>No. It only appends standard query parameters. The final URL is still on your own domain.</p></details>`,
  },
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
  'color-contrast-checker': {
    title: 'Color Contrast Checker — WCAG AA & AAA | Oh My Share',
    description: 'Free WCAG color contrast checker. Test text and background colors, see the contrast ratio and AA/AAA results, and copy the hex values.',
    h1: 'Color Contrast Checker',
    lead: 'Pick a text color and a background color to see the contrast ratio and whether the pair passes WCAG AA or AAA.',
    category: 'DesignApplication',
    toolHtml: `<div class="tool-shell" data-contrast-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Text color</span><input data-contrast-fg type="text" value="#1c1a17" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false"></label>
    <label class="tool-field"><span>Background color</span><input data-contrast-bg type="text" value="#f4efe4" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false"></label>
    <label class="tool-field"><span>Preview text</span><input data-contrast-text type="text" value="Readable text is easier to act on." maxlength="80"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-contrast-copy>Copy colors</button>
      <button type="button" class="btn" data-contrast-swap>Swap</button>
    </div>
    <p class="tool-status" data-contrast-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Preview</p>
    <div class="contrast-preview" data-contrast-preview>
      <strong data-contrast-big>Large text sample</strong>
      <p data-contrast-small>Small body text sample</p>
    </div>
    <p class="tool-result-row" data-contrast-pills style="margin-top:0"></p>
    <p class="tools-note">WCAG targets: 4.5:1 for normal text (AA), 7:1 for normal text (AAA), 3:1 for large text (AA) and 4.5:1 for large text (AAA).</p>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-contrast-tool]');
  if (!root) return;
  const q = (selector) => root.querySelector(selector);
  const fg = q('[data-contrast-fg]');
  const bg = q('[data-contrast-bg]');
  const text = q('[data-contrast-text]');
  const preview = q('[data-contrast-preview]');
  const big = q('[data-contrast-big]');
  const small = q('[data-contrast-small]');
  const pills = q('[data-contrast-pills]');
  const status = q('[data-contrast-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  function rgb(hex) {
    const value = String(hex || '').trim().replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(value)) return null;
    return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16));
  }
  function luminance(channels) {
    const values = channels.map((value) => value / 255).map((value) => value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4));
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  }
  function update() {
    const f = rgb(fg.value); const b = rgb(bg.value);
    if (!f || !b) {
      status.textContent = zh ? '请使用 6 位十六进制颜色，例如 #1c1a17。' : 'Use 6-digit hex colors like #1c1a17.';
      status.classList.add('error');
      pills.textContent = '';
      return;
    }
    const l1 = luminance(f); const l2 = luminance(b);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const rounded = Math.round(ratio * 100) / 100;
    preview.style.color = fg.value; preview.style.background = bg.value;
    big.textContent = text.value || 'Large text sample';
    small.textContent = text.value || 'Small body text sample';
    const checks = [
      [(zh ? 'AA 正文 ' : 'AA normal ') + rounded + ':1', ratio >= 4.5],
      [(zh ? 'AAA 正文 ' : 'AAA normal ') + rounded + ':1', ratio >= 7],
      [(zh ? 'AA 大字 ' : 'AA large ') + rounded + ':1', ratio >= 3],
      [(zh ? 'AAA 大字 ' : 'AAA large ') + rounded + ':1', ratio >= 4.5],
    ];
    pills.textContent = '';
    for (const [label, pass] of checks) {
      const pill = document.createElement('span');
      pill.className = 'tool-result-pill ' + (pass ? 'pass' : 'fail');
      pill.textContent = (pass ? (zh ? '通过 · ' : 'Pass · ') : (zh ? '失败 · ' : 'Fail · ')) + label;
      pills.appendChild(pill);
    }
    status.textContent = ratio >= 4.5 ? (zh ? '这组配色通过 WCAG AA 正文标准。' : 'This pair passes WCAG AA for normal text.') : (zh ? '这组配色未通过 WCAG AA 正文标准。' : 'This pair fails WCAG AA for normal text.');
    status.classList.toggle('error', ratio < 4.5);
  }
  [fg, bg, text].forEach((input) => input.addEventListener('input', update));
  q('[data-contrast-swap]').addEventListener('click', () => { const value = fg.value; fg.value = bg.value; bg.value = value; update(); });
  q('[data-contrast-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('color: ' + fg.value + '; background: ' + bg.value + ';'); status.textContent = zh ? '已复制颜色。' : 'Colors copied.'; status.classList.remove('error'); }
    catch { status.textContent = zh ? '复制失败。' : 'Copy failed.'; status.classList.add('error'); }
  });
  update();
})();`,
    content: `<h2>What this tool does</h2>
<p>Text needs enough contrast against its background to be readable, especially on phones and in bright rooms. This checker computes the WCAG contrast ratio between two hex colors and shows the AA and AAA results for normal and large text.</p>
<h2>How to use it</h2>
<ol>
  <li>Enter a text color and a background color as 6-digit hex values.</li>
  <li>Read the pass/fail pills and the live sample.</li>
  <li>Adjust one color until normal text reaches at least 4.5:1 for AA.</li>
</ol>
<h2>Why this matters for generated pages</h2>
<p>AI-generated pages often pick attractive color pairs that fail accessibility checks, such as pale gray text on white. Checking before publishing is faster than fixing after someone reports it.</p>
<h2>FAQ</h2>
<details><summary>What is a good contrast ratio?</summary><p>For normal text, 4.5:1 passes WCAG AA and 7:1 passes AAA. Large text (18pt regular or 14pt bold) needs 3:1 for AA and 4.5:1 for AAA.</p></details>
<details><summary>Does this check images or gradients?</summary><p>No. It checks two solid colors. For text over an image, check the worst-case area or add a solid overlay.</p></details>`,
  },
};

const TOOLS_ZH = {
  'open-graph-preview': {
    title: 'Open Graph 预览 — 免费 OG 标签与社交卡片生成器 | Oh My Share',
    description: '免费 Open Graph 预览与 meta 标签生成器。发布前查看页面在社交平台上的卡片效果，并复制 og: / twitter: 标签。',
    h1: 'Open Graph 预览',
    lead: '粘贴标题、描述和 URL，发布前查看社交卡片；满意后复制生成的 meta 标签。',
    toolHtml: `<div class="tool-shell" data-og-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>页面 URL</span><input data-og-url type="url" value="https://openanthropic.com/guides/share-ai-generated-html" placeholder="https://example.com/page"></label>
    <label class="tool-field"><span>标题</span><input data-og-title type="text" maxlength="120" value="用一条链接分享 AI 生成的 HTML" placeholder="页面标题"></label>
    <label class="tool-field"><span>描述</span><textarea data-og-desc maxlength="300" rows="3">粘贴生成的 HTML，得到链接，发到任何地方。无需注册。</textarea></label>
    <label class="tool-field"><span>图片 URL（可选）</span><input data-og-image type="url" value="" placeholder="https://example.com/og.png"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-og-copy>复制 meta 标签</button>
      <button type="button" class="btn" data-og-reset>重置</button>
    </div>
    <p class="tool-status" data-og-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">社交卡片预览</p>
    <div class="og-card" aria-live="polite">
      <div class="og-image" data-og-media><span data-og-fallback>预览图片</span></div>
      <div class="og-body">
        <span class="og-domain" data-og-domain>openanthropic.com</span>
        <strong class="og-title" data-og-preview-title></strong>
        <p class="og-desc" data-og-preview-desc></p>
      </div>
    </div>
    <p class="tool-preview-label" style="margin-top:18px">生成的标签</p>
    <pre class="tool-code" data-og-code></pre>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>链接预览是别人看到你分享页面时的第一印象。Open Graph 和 Twitter Card 标签决定 Slack、X、Discord、iMessage、WhatsApp 和搜索引擎显示什么标题、描述和图片。这个工具一次完成预览和标签生成。</p>
<h2>怎么用</h2>
<ol>
  <li>粘贴你准备分享的页面 URL。</li>
  <li>填写标题和简短描述，标题控制在 60 个字符以内最干净。</li>
  <li>如果有图片，填写绝对图片 URL（1200 × 630 是安全尺寸）。</li>
  <li>把生成的标签复制到页面 <code>&lt;head&gt;</code> 中再发布。</li>
</ol>
<h2>为什么 AI 生成页面需要它</h2>
<p>Claude、ChatGPT 或 Cursor 生成的页面经常不带 Open Graph 标签。它们在浏览器里打开正常，但发到聊天窗口时链接是空白的。补上标签只需要一次粘贴，却能让同一个页面在所有分享场景里看起来完整。</p>
<h2>常见问题</h2>
<details><summary>一定要有图片才有好的预览吗？</summary><p>不一定。标题和描述仍然会显示；有图片时卡片更大、更显眼，能配图就配。</p></details>
<details><summary>这个工具会抓取我的页面吗？</summary><p>不会。它完全在浏览器本地运行，只用你填写的内容生成标签，不会把数据发给服务器。</p></details>
<details><summary>标签应该放在哪里？</summary><p>放在页面的 <code>&lt;head&gt;</code> 元素里，title 和 description 之后。生成好的整块代码可以直接粘贴。</p></details>`,
  },
  'utm-builder': {
    title: 'UTM 生成器 — 免费活动链接工具 | Oh My Share',
    description: '免费 UTM 生成器。用 source、medium、campaign、term、content 参数生成活动链接，复制到邮件、社交帖子或发布活动中。',
    h1: 'UTM 生成器',
    lead: '不用手动改查询参数，给任意 URL 添加活动追踪参数。复制完整链接，放到下一次发帖里。',
    toolHtml: `<div class="tool-shell" data-utm-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>目标 URL</span><input data-utm-url type="url" value="https://openanthropic.com/templates" placeholder="https://example.com/page"></label>
    <label class="tool-field"><span>来源（utm_source）</span><input data-utm-source type="text" value="newsletter" placeholder="newsletter、x、reddit"></label>
    <label class="tool-field"><span>媒介（utm_medium）</span><input data-utm-medium type="text" value="email" placeholder="email、social、cpc"></label>
    <label class="tool-field"><span>活动（utm_campaign）</span><input data-utm-campaign type="text" value="launch" placeholder="launch、weekly-digest"></label>
    <label class="tool-field"><span>关键词（utm_term，可选）</span><input data-utm-term type="text" placeholder="keyword"></label>
    <label class="tool-field"><span>内容（utm_content，可选）</span><input data-utm-content type="text" placeholder="button-a"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-utm-copy>复制活动链接</button>
      <button type="button" class="btn" data-utm-reset>重置</button>
    </div>
    <p class="tool-status" data-utm-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">活动链接</p>
    <pre class="tool-code" data-utm-output></pre>
    <div class="tool-result-row" data-utm-breakdown></div>
    <p class="tools-note">值尽量用小写，一条链接只对应一个来源。参数命名保持一致，分析后台分组会轻松很多。</p>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>UTM 参数告诉分析工具访问者是从哪条链接来的。这个生成器接收目标 URL，添加标准的 <code>utm_source</code>、<code>utm_medium</code> 和 <code>utm_campaign</code> 参数，不改动页面本身。</p>
<h2>怎么用</h2>
<ol>
  <li>粘贴带 <code>https://</code> 的完整目标 URL。</li>
  <li>选择来源和媒介；同一个活动里保持命名一致。</li>
  <li>填写活动名称，需要做 A/B 测试时再加 term 或 content。</li>
  <li>复制生成的 URL，在帖子、邮件或广告里使用这个精确链接。</li>
</ol>
<h2>常见错误</h2>
<ul>
  <li>不同渠道用了相同的 source，归因会不可靠。</li>
  <li>活动进行到一半改了 campaign 名称，报表会被拆散。</li>
  <li>给站内链接加 UTM，可能让分析工具看不到原始来源。</li>
</ul>
<h2>常见问题</h2>
<details><summary>UTM 参数区分大小写吗？</summary><p>不同分析工具略有差异，但大多数只会在拼写和大小写一致时归为同一来源。建议统一用小写，并约定一套简单命名规则。</p></details>
<details><summary>这个工具会缩短链接吗？</summary><p>不会。它只添加标准查询参数，最终 URL 仍然在你的域名下。</p></details>`,
  },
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
  'color-contrast-checker': {
    title: '颜色对比度检查 — WCAG AA & AAA | Oh My Share',
    description: '免费 WCAG 颜色对比度检查器。测试文字与背景颜色，查看对比度和 AA/AAA 结果，并复制十六进制色值。',
    h1: '颜色对比度检查',
    lead: '选择文字颜色和背景颜色，查看对比度，以及这组配色是否通过 WCAG AA 或 AAA。',
    toolHtml: `<div class="tool-shell" data-contrast-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>文字颜色</span><input data-contrast-fg type="text" value="#1c1a17" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false"></label>
    <label class="tool-field"><span>背景颜色</span><input data-contrast-bg type="text" value="#f4efe4" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false"></label>
    <label class="tool-field"><span>预览文字</span><input data-contrast-text type="text" value="清晰的文字更容易让人采取行动。" maxlength="80"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-contrast-copy>复制颜色</button>
      <button type="button" class="btn" data-contrast-swap>交换</button>
    </div>
    <p class="tool-status" data-contrast-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">预览</p>
    <div class="contrast-preview" data-contrast-preview>
      <strong data-contrast-big>大号文字示例</strong>
      <p data-contrast-small>正文小号文字示例</p>
    </div>
    <p class="tool-result-row" data-contrast-pills style="margin-top:0"></p>
    <p class="tools-note">WCAG 目标：正文 4.5:1（AA）、7:1（AAA）；大号文字 3:1（AA）、4.5:1（AAA）。</p>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>文字和背景之间需要足够的对比度才容易阅读，尤其是在手机和强光环境下。这个检查器计算两种十六进制颜色之间的 WCAG 对比度，并显示正文和大号文字的 AA、AAA 结果。</p>
<h2>怎么用</h2>
<ol>
  <li>输入文字颜色和背景颜色，使用 6 位十六进制值。</li>
  <li>查看通过/失败标签和实时示例。</li>
  <li>调整其中一种颜色，直到正文至少达到 4.5:1（AA）。</li>
</ol>
<h2>为什么生成页面需要它</h2>
<p>AI 生成的页面经常选出好看的配色，却通不过无障碍检查，例如白底浅灰字。发布前检查一次，比等别人举报后再修快得多。</p>
<h2>常见问题</h2>
<details><summary>什么样的对比度算好？</summary><p>正文达到 4.5:1 通过 WCAG AA，7:1 通过 AAA。大号文字（18pt 普通字或 14pt 粗体）需要 3:1（AA）和 4.5:1（AAA）。</p></details>
<details><summary>这个工具会检查图片或渐变吗？</summary><p>不会。它只检查两种纯色。文字叠在图片上时，请检查最差区域，或者加一层纯色遮罩。</p></details>`,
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
    .map((tool) => `<a href="/tools/${tool.slug}">${lang === 'zh' ? tool.nameZh : tool.name}</a>`)
    .join('\n      ');
}

const INDEX_COPY = {
  en: {
    title: 'Free HTML & Publishing Tools | Oh My Share',
    description: 'Small browser-based tools for publishing pages: Open Graph preview, UTM builder, Markdown to HTML and color contrast checker. Free, no signup.',
    kicker: 'Publishing utilities',
    h1: 'Small tools that make a page ready to share.',
    lead: 'Everything runs locally in your browser. Preview the result, copy what you need, then publish the page with Oh My Share when it is ready.',
    note: 'No account is required to use the tools. Sign in only when you want to keep links, publish to the gallery or claim a custom URL.',
    cta: 'Open tool →',
    breadcrumb: 'Tools',
    schemaName: 'Free publishing tools',
    schemaDescription: 'Browser-based tools for preparing web pages before publishing.',
  },
  zh: {
    title: '免费 HTML 与发布工具 | Oh My Share',
    description: '用于发布前准备的浏览器小工具：Open Graph 预览、UTM 生成器、Markdown 转 HTML 和颜色对比度检查。免费、无需注册。',
    kicker: '发布工具',
    h1: '让页面准备好被分享的小工具。',
    lead: '所有工具都在浏览器本地运行。预览结果、复制需要的内容，准备好后用 Oh My Share 发布。',
    note: '使用这些工具不需要账号。只有想保存链接、发布到广场或领取自定义链接时才需要登录。',
    cta: '打开工具 →',
    breadcrumb: '工具',
    schemaName: '免费发布工具',
    schemaDescription: '用于发布前准备网页的浏览器本地工具。',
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
  const cards = TOOL_LIST.map((tool) => `<a class="tool-card" href="/tools/${tool.slug}">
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
  // Extract FAQ pairs from the rendered details blocks only when present.
  const faqMatches = [...tool.content.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)];
  if (faqMatches.length) {
    jsonLdFaq.mainEntity = faqMatches.map((match) => ({
      '@type': 'Question',
      name: match[1].replace(/<[^>]+>/g, ''),
      acceptedAnswer: { '@type': 'Answer', text: match[2].replace(/<[^>]+>/g, '') },
    }));
  }
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    '/tools',
    `<a class="lang-switch" href="/tools/${slug}?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>${accountActionHtml(I18N[lang], viewer)}`
  );
  const zh = lang === 'zh';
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

export const TOOL_SLUGS = TOOL_LIST.map((tool) => tool.slug);
