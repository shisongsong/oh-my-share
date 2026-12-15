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
  { slug: 'json-formatter', name: 'JSON Formatter', nameZh: 'JSON 格式化', kicker: 'JSON', kickerZh: 'JSON', desc: 'Format, validate and minify JSON with readable indentation or a compact result.', descZh: '格式化、校验和压缩 JSON，支持易读缩进和紧凑输出。' },
  { slug: 'base64-encoder', name: 'Base64 Encoder / Decoder', nameZh: 'Base64 编解码', kicker: 'Encoding', kickerZh: '编码', desc: 'Encode text to Base64 or decode Base64 back to text. Unicode-safe and local.', descZh: '把文本编码为 Base64，或把 Base64 解码回文本，支持中文，本地运行。' },
  { slug: 'unix-timestamp-converter', name: 'Unix Timestamp Converter', nameZh: 'Unix 时间戳转换', kicker: 'Time', kickerZh: '时间', desc: 'Convert Unix timestamps to UTC, ISO and local dates, or convert a date back to a timestamp.', descZh: '把 Unix 时间戳转成 UTC、ISO 和本地时间，也能把日期转回时间戳。' },
  { slug: 'regex-tester', name: 'Regex Tester', nameZh: '正则表达式测试', kicker: 'Developer', kickerZh: '开发', desc: 'Test JavaScript regular expressions with flags, match positions and groups.', descZh: '测试 JavaScript 正则表达式，支持 flags、匹配位置和分组结果。' },
  { slug: 'hash-generator', name: 'Hash Generator', nameZh: '哈希生成器', kicker: 'Security', kickerZh: '安全', desc: 'Generate SHA-256, SHA-512 and SHA-1 hashes from text locally in your browser.', descZh: '在浏览器本地把文本生成 SHA-256、SHA-512 和 SHA-1 哈希。' },
  { slug: 'uuid-generator', name: 'UUID Generator', nameZh: 'UUID 生成器', kicker: 'Developer', kickerZh: '开发', desc: 'Generate one or many random UUID v4 values and copy them in one click.', descZh: '生成一个或多个随机 UUID v4，一键复制。' },
  { slug: 'url-encoder', name: 'URL Encoder / Decoder', nameZh: 'URL 编解码', kicker: 'Encoding', kickerZh: '编码', desc: 'Percent-encode text for a URL query or decode an encoded URL string.', descZh: '把文本进行 URL 百分号编码，或解码已编码的 URL 字符串。' },
  { slug: 'jwt-decoder', name: 'JWT Decoder', nameZh: 'JWT 解码', kicker: 'Developer', kickerZh: '开发', desc: 'Decode a JWT header and payload to inspect claims and expiry. No signature verification.', descZh: '解码 JWT 的 header 和 payload，查看声明和过期时间；不验证签名。' },
  { slug: 'markdown-to-html', name: 'Markdown to HTML', nameZh: 'Markdown 转 HTML', kicker: 'Convert', kickerZh: '转换', desc: 'Turn Markdown notes into a complete, copy-ready HTML fragment with a live preview.', descZh: '把 Markdown 笔记转成可复制的 HTML 片段，带实时预览。' },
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
  'json-formatter': {
    title: 'JSON Formatter, Validator & Minifier — Free Online | Oh My Share',
    description: 'Format, validate and minify JSON in your browser. Get readable indentation or a compact string, with clear syntax errors. Free, no signup.',
    h1: 'JSON Formatter',
    lead: 'Paste JSON to validate it, format it for reading, or minify it for transport. Everything runs locally in your browser.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-json-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>JSON input</span><textarea data-json-input rows="12" spellcheck="false">{"name":"Oh My Share","tools":["json","base64"],"ok":true}</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-json-format>Format</button>
      <button type="button" class="btn" data-json-minify>Minify</button>
      <button type="button" class="btn" data-json-copy>Copy result</button>
    </div>
    <p class="tool-status" data-json-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Result</p>
    <pre class="tool-code" data-json-output></pre>
    <p class="tools-note" data-json-stats></p>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-json-tool]');
  if (!root) return;
  const input = root.querySelector('[data-json-input]');
  const output = root.querySelector('[data-json-output]');
  const status = root.querySelector('[data-json-status]');
  const stats = root.querySelector('[data-json-stats]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function run(mode) {
    try {
      const parsed = JSON.parse(input.value);
      output.textContent = JSON.stringify(parsed, null, mode === 'minify' ? 0 : 2);
      const bytes = new TextEncoder().encode(output.textContent).byteLength;
      stats.textContent = label('Output: ' + bytes + ' bytes', '输出：' + bytes + ' 字节');
      status.textContent = mode === 'minify' ? label('Minified.', '已压缩。') : label('Formatted.', '已格式化。');
      status.classList.remove('error');
    } catch (error) {
      output.textContent = '';
      stats.textContent = '';
      status.textContent = label('Invalid JSON: ', 'JSON 无效：') + error.message;
      status.classList.add('error');
    }
  }
  root.querySelector('[data-json-format]').addEventListener('click', () => run('format'));
  root.querySelector('[data-json-minify]').addEventListener('click', () => run('minify'));
  root.querySelector('[data-json-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('Result copied.', '已复制结果。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
  run('format');
})();`,
    content: `<h2>What this tool does</h2>
<p>JSON is easy for machines and hard for people to scan. This formatter validates the syntax, indents nested objects and arrays, and can also produce a compact single-line version for APIs or logs.</p>
<h2>How to use it</h2>
<ol><li>Paste JSON into the left panel.</li><li>Click Format for readable output or Minify for the smallest valid string.</li><li>Copy the result when it looks right.</li></ol>
<h2>FAQ</h2>
<details><summary>Does it upload my JSON?</summary><p>No. Parsing and formatting happen entirely in your browser; nothing is sent to a server.</p></details>
<details><summary>Why does it say invalid JSON?</summary><p>Common causes are trailing commas, single quotes and unquoted keys. The error message points to the position where parsing stopped.</p></details>`,
  },
  'base64-encoder': {
    title: 'Base64 Encoder & Decoder — Free Online | Oh My Share',
    description: 'Encode text to Base64 or decode Base64 back to text in your browser. Unicode-safe, with copy and one-click swap. Free, no signup.',
    h1: 'Base64 Encoder / Decoder',
    lead: 'Encode text to Base64 or decode Base64 back to readable text. Chinese and emoji are handled correctly.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-b64-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Input</span><textarea data-b64-input rows="11" spellcheck="false">Hello, Oh My Share!</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-b64-encode>Encode</button>
      <button type="button" class="btn" data-b64-decode>Decode</button>
      <button type="button" class="btn" data-b64-copy>Copy result</button>
    </div>
    <p class="tool-status" data-b64-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Result</p>
    <pre class="tool-code" data-b64-output></pre>
    <p class="tools-note">Standard Base64, not URL-safe. Whitespace in decoded input is ignored.</p>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-b64-tool]');
  if (!root) return;
  const input = root.querySelector('[data-b64-input]');
  const output = root.querySelector('[data-b64-output]');
  const status = root.querySelector('[data-b64-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function encode() {
    try {
      const bytes = new TextEncoder().encode(input.value);
      let binary = '';
      bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
      output.textContent = btoa(binary);
      status.textContent = label('Encoded.', '已编码。');
      status.classList.remove('error');
    } catch (error) { output.textContent = ''; status.textContent = label('Encoding failed.', '编码失败。'); status.classList.add('error'); }
  }
  function decode() {
    try {
      const clean = input.value.replace(/\s+/g, '');
      const binary = atob(clean);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      output.textContent = new TextDecoder().decode(bytes);
      status.textContent = label('Decoded.', '已解码。');
      status.classList.remove('error');
    } catch (error) { output.textContent = ''; status.textContent = label('Invalid Base64 input.', 'Base64 输入无效。'); status.classList.add('error'); }
  }
  root.querySelector('[data-b64-encode]').addEventListener('click', encode);
  root.querySelector('[data-b64-decode]').addEventListener('click', decode);
  root.querySelector('[data-b64-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('Result copied.', '已复制结果。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
  encode();
})();`,
    content: `<h2>What this tool does</h2>
<p>Base64 turns arbitrary bytes into text that can travel through systems that only accept ASCII. This tool encodes UTF-8 text into standard Base64 and decodes it back without corrupting Chinese or emoji.</p>
<h2>How to use it</h2>
<ol><li>Paste plain text and click Encode.</li><li>Or paste Base64 and click Decode.</li><li>Copy the result from the right panel.</li></ol>
<h2>FAQ</h2>
<details><summary>Is Base64 encryption?</summary><p>No. It is an encoding; anyone can decode it. Use encryption when the content needs to stay private.</p></details>
<details><summary>Does it support URL-safe Base64?</summary><p>This tool uses the standard alphabet. Replace + with - and / with _ yourself when a service requires URL-safe Base64.</p></details>`,
  },
  'unix-timestamp-converter': {
    title: 'Unix Timestamp Converter — Free Online | Oh My Share',
    description: 'Convert Unix timestamps to UTC, ISO 8601 and local time, or turn a local date and time back into a Unix timestamp.',
    h1: 'Unix Timestamp Converter',
    lead: 'Convert seconds or milliseconds to a readable date and time, or convert a local date back to a timestamp.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-ts-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Unix timestamp</span><input data-ts-input type="text" inputmode="numeric" placeholder="e.g. 1765764000"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-ts-to-date>Convert to date</button>
      <button type="button" class="btn" data-ts-now>Use current time</button>
    </div>
    <label class="tool-field" style="margin-top:16px"><span>Local date and time</span><input data-ts-date type="datetime-local"></label>
    <div class="tool-actions">
      <button type="button" class="btn" data-ts-to-ts>Convert to timestamp</button>
    </div>
    <p class="tool-status" data-ts-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Result</p>
    <pre class="tool-code" data-ts-output></pre>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-ts-tool]');
  if (!root) return;
  const input = root.querySelector('[data-ts-input]');
  const date = root.querySelector('[data-ts-date]');
  const output = root.querySelector('[data-ts-output]');
  const status = root.querySelector('[data-ts-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function show(ms) {
    output.textContent = [
      label('Unix seconds: ', 'Unix 秒：') + Math.floor(ms / 1000),
      label('Unix milliseconds: ', 'Unix 毫秒：') + ms,
      'ISO 8601: ' + new Date(ms).toISOString(),
      'UTC: ' + new Date(ms).toUTCString(),
      label('Local: ', '本地时间：') + new Date(ms).toLocaleString()
    ].join('\n');
  }
  function toDate() {
    const raw = input.value.trim();
    if (!raw) { status.textContent = label('Enter a Unix timestamp first.', '请先输入 Unix 时间戳。'); status.classList.add('error'); return; }
    const n = Number(raw);
    if (!Number.isFinite(n)) { status.textContent = label('That is not a number.', '这不是有效数字。'); status.classList.add('error'); return; }
    const ms = Math.abs(n) > 1e12 ? n : n * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) { status.textContent = label('That timestamp is out of range.', '时间戳超出范围。'); status.classList.add('error'); return; }
    show(ms); status.textContent = label('Converted.', '已转换。'); status.classList.remove('error');
  }
  root.querySelector('[data-ts-to-date]').addEventListener('click', toDate);
  root.querySelector('[data-ts-now]').addEventListener('click', () => {
    const ms = Date.now(); input.value = Math.floor(ms / 1000); show(ms); status.textContent = label('Current time.', '已填入当前时间。'); status.classList.remove('error');
  });
  root.querySelector('[data-ts-to-ts]').addEventListener('click', () => {
    if (!date.value) { status.textContent = label('Choose a date and time first.', '请先选择日期和时间。'); status.classList.add('error'); return; }
    const ms = new Date(date.value).getTime();
    if (Number.isNaN(ms)) { status.textContent = label('That date is invalid.', '日期无效。'); status.classList.add('error'); return; }
    input.value = Math.floor(ms / 1000); show(ms); status.textContent = label('Converted.', '已转换。'); status.classList.remove('error');
  });
  const now = Date.now();
  input.value = Math.floor(now / 1000);
  show(now);
})();`,
    content: `<h2>What this tool does</h2>
<p>Unix time is the number of seconds since 1970-01-01 00:00:00 UTC. APIs, logs and JWTs use it constantly; this tool turns it into dates you can read and back again.</p>
<h2>How to use it</h2>
<ol><li>Paste a Unix timestamp and click Convert to date.</li><li>Or pick a local date and time and click Convert to timestamp.</li><li>Seconds and milliseconds are detected automatically.</li></ol>
<h2>FAQ</h2>
<details><summary>Which timezone is shown?</summary><p>ISO and UTC are timezone-independent. The local line uses your browser's timezone.</p></details>
<details><summary>Does it handle milliseconds?</summary><p>Yes. Values larger than 10^12 are treated as milliseconds.</p></details>`,
  },

  'regex-tester': {
    title: 'Regex Tester — Free Online JavaScript Regex Tool | Oh My Share',
    description: 'Test JavaScript regular expressions in your browser. See matches, positions and capture groups with global, ignore-case and multiline flags.',
    h1: 'Regex Tester',
    lead: 'Enter a regular expression and a test string to see matches, positions and groups. Runs locally in your browser.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-re-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Pattern</span><input data-re-pattern type="text" value="\\b\\w{4,}\\b" spellcheck="false" placeholder="regular expression"></label>
    <div class="tool-actions" aria-label="Flags">
      <label><input type="checkbox" data-re-flag="g" checked> g</label>
      <label><input type="checkbox" data-re-flag="i"> i</label>
      <label><input type="checkbox" data-re-flag="m"> m</label>
      <label><input type="checkbox" data-re-flag="s"> s</label>
      <label><input type="checkbox" data-re-flag="u"> u</label>
    </div>
    <label class="tool-field" style="margin-top:14px"><span>Test string</span><textarea data-re-text rows="8" spellcheck="false">Oh My Share makes HTML easy to share in 2026.</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-re-run>Test</button>
      <button type="button" class="btn" data-re-copy>Copy matches</button>
    </div>
    <p class="tool-status" data-re-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Matches</p>
    <pre class="tool-code" data-re-output></pre>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-re-tool]');
  if (!root) return;
  const pattern = root.querySelector('[data-re-pattern]');
  const text = root.querySelector('[data-re-text]');
  const output = root.querySelector('[data-re-output]');
  const status = root.querySelector('[data-re-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function run() {
    const flags = Array.from(root.querySelectorAll('[data-re-flag]:checked')).map((box) => box.dataset.reFlag).join('');
    let re;
    try { re = new RegExp(pattern.value, flags); }
    catch (error) { output.textContent = ''; status.textContent = label('Invalid regex: ', '正则无效：') + error.message; status.classList.add('error'); return; }
    const source = text.value;
    const lines = [];
    let match;
    let guard = 0;
    if (re.global) {
      while ((match = re.exec(source)) !== null && guard < 200) {
        lines.push('#' + (lines.length + 1) + ' @ ' + match.index + ': ' + JSON.stringify(match[0]) + (match.length > 1 ? ' groups: ' + JSON.stringify(match.slice(1)) : ''));
        if (match[0] === '') re.lastIndex += 1;
        guard += 1;
      }
    } else {
      match = re.exec(source);
      if (match) lines.push('#' + 1 + ' @ ' + match.index + ': ' + JSON.stringify(match[0]) + (match.length > 1 ? ' groups: ' + JSON.stringify(match.slice(1)) : ''));
    }
    output.textContent = lines.join('\n');
    status.textContent = label(lines.length + ' match(es).', '匹配到 ' + lines.length + ' 处。');
    status.classList.remove('error');
  }
  root.querySelector('[data-re-run]').addEventListener('click', run);
  root.querySelector('[data-re-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('Matches copied.', '已复制匹配结果。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
  run();
})();`,
    content: `<h2>What this tool does</h2>
<p>Regular expressions are hard to debug by reading alone. This tester runs a JavaScript <code>RegExp</code> against sample text and prints each match, its index and capture groups.</p>
<h2>How to use it</h2>
<ol><li>Enter the pattern without surrounding slashes.</li><li>Select the flags you need (g, i, m, s, u).</li><li>Paste the test string and click Test.</li></ol>
<h2>FAQ</h2>
<details><summary>Does it support lookbehind?</summary><p>Support depends on your browser engine. Modern Chrome, Safari and Firefox support lookbehind; very old browsers may not.</p></details>
<details><summary>Why are matches limited?</summary><p>A global pattern that can match empty strings can loop forever. The tester stops after 200 matches to protect the tab.</p></details>`,
  },
  'hash-generator': {
    title: 'Hash Generator — SHA-256, SHA-512, SHA-1 Online | Oh My Share',
    description: 'Generate SHA-256, SHA-512 and SHA-1 hashes from text in your browser with Web Crypto. Free, local and copy-friendly.',
    h1: 'Hash Generator',
    lead: 'Turn text into a SHA-256, SHA-512 or SHA-1 digest. Hashing happens locally with Web Crypto.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-hash-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Text</span><textarea data-hash-input rows="9" spellcheck="false">hello</textarea></label>
    <label class="tool-field"><span>Algorithm</span><select data-hash-algo><option value="SHA-256">SHA-256</option><option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1</option></select></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-hash-run>Generate hash</button>
      <button type="button" class="btn" data-hash-copy>Copy hash</button>
    </div>
    <p class="tool-status" data-hash-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Hex digest</p>
    <pre class="tool-code" data-hash-output></pre>
    <p class="tools-note">Hashes are one-way fingerprints, not encryption. SHA-1 is included for legacy checks only.</p>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-hash-tool]');
  if (!root) return;
  const input = root.querySelector('[data-hash-input]');
  const algo = root.querySelector('[data-hash-algo]');
  const output = root.querySelector('[data-hash-output]');
  const status = root.querySelector('[data-hash-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  async function run() {
    try {
      if (!root || !crypto || !crypto.subtle) throw new Error('Web Crypto unavailable');
      const bytes = new TextEncoder().encode(input.value);
      const digest = await crypto.subtle.digest(algo.value, bytes);
      const hex = Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
      output.textContent = hex;
      status.textContent = label('Hash generated.', '哈希已生成。');
      status.classList.remove('error');
    } catch (error) { output.textContent = ''; status.textContent = label('Hashing failed: ', '哈希失败：') + error.message; status.classList.add('error'); }
  }
  root.querySelector('[data-hash-run]').addEventListener('click', run);
  algo.addEventListener('change', run);
  root.querySelector('[data-hash-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('Hash copied.', '已复制哈希。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
  run();
})();`,
    content: `<h2>What this tool does</h2>
<p>A cryptographic hash turns any input into a fixed-length fingerprint. SHA-256 is the common default for checksums and signatures; SHA-512 produces a longer digest; SHA-1 remains for legacy verification only.</p>
<h2>How to use it</h2>
<ol><li>Type or paste the text you want to fingerprint.</li><li>Choose an algorithm.</li><li>Copy the hex digest.</li></ol>
<h2>FAQ</h2>
<details><summary>Is a hash encryption?</summary><p>No. A hash is one-way; you cannot decrypt it back to the original text. Use encryption when you need to recover the content.</p></details>
<details><summary>Is MD5 supported?</summary><p>No. Web Crypto does not expose MD5, and SHA-256 is the better default for new work.</p></details>`,
  },
  'uuid-generator': {
    title: 'UUID Generator — Free Random UUID v4 Online | Oh My Share',
    description: 'Generate one or many random UUID v4 values in your browser. Copy all or pick a single identifier. Free, no signup.',
    h1: 'UUID Generator',
    lead: 'Generate random UUID v4 identifiers in bulk and copy them as a newline-separated list.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-uuid-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>How many UUIDs?</span><input data-uuid-count type="number" min="1" max="100" value="5"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-uuid-run>Generate</button>
      <button type="button" class="btn" data-uuid-copy>Copy all</button>
    </div>
    <p class="tool-status" data-uuid-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">UUIDs</p>
    <pre class="tool-code" data-uuid-output></pre>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-uuid-tool]');
  if (!root) return;
  const count = root.querySelector('[data-uuid-count]');
  const output = root.querySelector('[data-uuid-output]');
  const status = root.querySelector('[data-uuid-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function fallbackUuid() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }
  function run() {
    const n = Math.max(1, Math.min(100, parseInt(count.value, 10) || 1));
    count.value = String(n);
    const ids = [];
    for (let index = 0; index < n; index += 1) {
      ids.push(typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : fallbackUuid());
    }
    output.textContent = ids.join('\n');
    status.textContent = label(n + ' UUID(s) generated.', '已生成 ' + n + ' 个 UUID。');
    status.classList.remove('error');
  }
  root.querySelector('[data-uuid-run]').addEventListener('click', run);
  root.querySelector('[data-uuid-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('UUIDs copied.', '已复制 UUID。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
  run();
})();`,
    content: `<h2>What this tool does</h2>
<p>UUID v4 is a 128-bit identifier with enough randomness for database keys, request IDs and file names. This generator uses the browser's cryptographic random source and can produce up to 100 at once.</p>
<h2>How to use it</h2>
<ol><li>Set how many identifiers you need.</li><li>Click Generate.</li><li>Copy the list, one UUID per line.</li></ol>
<h2>FAQ</h2>
<details><summary>Are these UUIDs random?</summary><p>Yes. They use <code>crypto.randomUUID()</code> when available and fall back to the Web Crypto random source with the v4 version bits set.</p></details>
<details><summary>Can I use them as secrets?</summary><p>UUIDs are identifiers, not passwords or API tokens. Use a dedicated secret generator when security depends on unpredictability.</p></details>`,
  },
  'url-encoder': {
    title: 'URL Encoder & Decoder — Free Online | Oh My Share',
    description: 'Percent-encode text for a URL query or decode an encoded URL component in your browser. Unicode-safe and instant.',
    h1: 'URL Encoder / Decoder',
    lead: 'Encode text for use inside a URL query or path, or decode a percent-encoded component back to readable text.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-url-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Input</span><textarea data-url-input rows="10" spellcheck="false">https://example.com/search?q=hello world&lang=中文</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-url-encode>Encode</button>
      <button type="button" class="btn" data-url-decode>Decode</button>
      <button type="button" class="btn" data-url-copy>Copy result</button>
    </div>
    <p class="tool-status" data-url-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Result</p>
    <pre class="tool-code" data-url-output></pre>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-url-tool]');
  if (!root) return;
  const input = root.querySelector('[data-url-input]');
  const output = root.querySelector('[data-url-output]');
  const status = root.querySelector('[data-url-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function encode() {
    try { output.textContent = encodeURIComponent(input.value); status.textContent = label('Encoded.', '已编码。'); status.classList.remove('error'); }
    catch (error) { output.textContent = ''; status.textContent = label('Encoding failed.', '编码失败。'); status.classList.add('error'); }
  }
  function decode() {
    try { output.textContent = decodeURIComponent(input.value); status.textContent = label('Decoded.', '已解码。'); status.classList.remove('error'); }
    catch (error) { output.textContent = ''; status.textContent = label('Invalid percent-encoding.', '百分号编码无效。'); status.classList.add('error'); }
  }
  root.querySelector('[data-url-encode]').addEventListener('click', encode);
  root.querySelector('[data-url-decode]').addEventListener('click', decode);
  root.querySelector('[data-url-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('Result copied.', '已复制结果。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
  encode();
})();`,
    content: `<h2>What this tool does</h2>
<p>URLs reserve characters such as spaces, ampersands and non-ASCII letters. Percent-encoding turns text into a form that can safely sit inside a query value or path segment. This tool uses JavaScript's <code>encodeURIComponent</code> and <code>decodeURIComponent</code>.</p>
<h2>How to use it</h2>
<ol><li>Paste text or a URL component.</li><li>Click Encode to escape it, or Decode to read a percent-encoded value.</li><li>Copy the result.</li></ol>
<h2>FAQ</h2>
<details><summary>Should I encode a whole URL?</summary><p>No. Encode each query value separately; encoding a whole URL would turn <code>://</code> into escaped characters. Use this on the piece you are inserting.</p></details>
<details><summary>Why does decode fail?</summary><p>A malformed percent sign, such as a lone <code>%</code> or <code>%ZZ</code>, is not valid encoding. Check the input for missing hex digits.</p></details>`,
  },
  'jwt-decoder': {
    title: 'JWT Decoder — Inspect Header & Payload Online | Oh My Share',
    description: 'Decode a JWT header and payload in your browser to inspect claims and expiry. Does not verify signatures and never uploads the token.',
    h1: 'JWT Decoder',
    lead: 'Paste a JSON Web Token to inspect its header, payload and expiration. Nothing is uploaded; signatures are not verified.',
    category: 'DeveloperApplication',
    toolHtml: `<div class="tool-shell" data-jwt-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>JWT</span><textarea data-jwt-input rows="8" spellcheck="false" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."></textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-jwt-run>Decode</button>
      <button type="button" class="btn" data-jwt-copy>Copy JSON</button>
    </div>
    <p class="tool-status" data-jwt-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">Decoded token</p>
    <pre class="tool-code" data-jwt-output></pre>
    <p class="tools-note">Decoding is not verification. Never trust claims from a token whose signature you have not checked on a server.</p>
  </div>
</div>`,
    script: String.raw`(() => {
  const root = document.querySelector('[data-jwt-tool]');
  if (!root) return;
  const input = root.querySelector('[data-jwt-input]');
  const output = root.querySelector('[data-jwt-output]');
  const status = root.querySelector('[data-jwt-status]');
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function decodePart(part) {
    const padded = part.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - part.length % 4) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function run() {
    try {
      const parts = input.value.trim().split('.');
      if (parts.length !== 3) throw new Error(label('expected 3 dot-separated parts', '需要 3 段以点分隔的内容'));
      const header = decodePart(parts[0]);
      const payload = decodePart(parts[1]);
      const lines = [label('HEADER:', 'HEADER：'), JSON.stringify(header, null, 2), '', label('PAYLOAD:', 'PAYLOAD：'), JSON.stringify(payload, null, 2)];
      if (payload && typeof payload.exp === 'number') {
        const when = new Date(payload.exp * 1000);
        lines.push('', label('Expires: ', '过期时间：') + when.toISOString() + (when.getTime() < Date.now() ? label(' (expired)', '（已过期）') : ''));
      }
      output.textContent = lines.join('\n');
      status.textContent = label('Decoded locally. Signature not verified.', '已在本地解码，未验证签名。');
      status.classList.remove('error');
    } catch (error) { output.textContent = ''; status.textContent = label('Invalid JWT: ', 'JWT 无效：') + error.message; status.classList.add('error'); }
  }
  root.querySelector('[data-jwt-run]').addEventListener('click', run);
  root.querySelector('[data-jwt-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(output.textContent); status.textContent = label('Decoded JSON copied.', '已复制解码结果。'); status.classList.remove('error'); }
    catch { status.textContent = label('Copy failed.', '复制失败。'); status.classList.add('error'); }
  });
})();`,
    content: `<h2>What this tool does</h2>
<p>A JWT has three dot-separated parts: header, payload and signature. This tool Base64URL-decodes the first two so you can inspect the algorithm, claims and expiration while debugging authentication.</p>
<h2>How to use it</h2>
<ol><li>Paste a JWT into the input.</li><li>Click Decode to see the header and payload.</li><li>If an <code>exp</code> claim exists, the tool shows the expiration time and whether it has passed.</li></ol>
<h2>FAQ</h2>
<details><summary>Does it verify the signature?</summary><p>No. It only decodes the token. Verify signatures and claims on your server before trusting them.</p></details>
<details><summary>Is it safe to paste a production token?</summary><p>Decoding happens locally in your browser and nothing is sent to a server. Still, treat real tokens as secrets and avoid pasting them into untrusted tools.</p></details>`,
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
  'json-formatter': {
    title: 'JSON 格式化、校验与压缩 — 免费在线 | Oh My Share',
    description: '在浏览器中格式化、校验和压缩 JSON，获得易读缩进或紧凑字符串，并显示清晰语法错误。免费、无需注册。',
    h1: 'JSON 格式化',
    lead: '粘贴 JSON，校验语法、格式化以便阅读，或压缩后传输。所有处理都在浏览器本地完成。',
    toolHtml: `<div class="tool-shell" data-json-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>JSON 输入</span><textarea data-json-input rows="12" spellcheck="false">{"name":"Oh My Share","tools":["json","base64"],"ok":true}</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-json-format>格式化</button>
      <button type="button" class="btn" data-json-minify>压缩</button>
      <button type="button" class="btn" data-json-copy>复制结果</button>
    </div>
    <p class="tool-status" data-json-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">结果</p>
    <pre class="tool-code" data-json-output></pre>
    <p class="tools-note" data-json-stats></p>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>JSON 对机器友好，对人眼不友好。这个工具校验语法、缩进嵌套对象和数组，也可以生成紧凑的单行版本，方便放进 API 或日志。</p>
<h2>怎么用</h2>
<ol><li>把 JSON 粘贴到左侧。</li><li>点击格式化获得易读结果，或点击压缩得到最短合法字符串。</li><li>确认无误后复制结果。</li></ol>
<h2>常见问题</h2>
<details><summary>会上传我的 JSON 吗？</summary><p>不会。解析和格式化完全在浏览器本地完成，不会发送到服务器。</p></details>
<details><summary>为什么提示 JSON 无效？</summary><p>常见原因是尾随逗号、单引号和未加引号的键。错误信息会指出解析停止的位置。</p></details>`,
  },
  'base64-encoder': {
    title: 'Base64 编码与解码 — 免费在线 | Oh My Share',
    description: '在浏览器中把文本编码为 Base64，或把 Base64 解码回文本。支持中文和 emoji，一键复制。免费、无需注册。',
    h1: 'Base64 编解码',
    lead: '把文本编码为 Base64，或把 Base64 解码回可读文本；中文和 emoji 不会乱码。',
    toolHtml: `<div class="tool-shell" data-b64-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>输入</span><textarea data-b64-input rows="11" spellcheck="false">你好，Oh My Share！</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-b64-encode>编码</button>
      <button type="button" class="btn" data-b64-decode>解码</button>
      <button type="button" class="btn" data-b64-copy>复制结果</button>
    </div>
    <p class="tool-status" data-b64-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">结果</p>
    <pre class="tool-code" data-b64-output></pre>
    <p class="tools-note">使用标准 Base64，不是 URL-safe 变体。解码时会忽略空白字符。</p>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>Base64 把任意字节转成只含 ASCII 的文本，方便通过只接受文本的系统传输。这个工具把 UTF-8 文本编码为标准 Base64，也能解码回来，不会破坏中文或 emoji。</p>
<h2>怎么用</h2>
<ol><li>粘贴普通文本，点击编码。</li><li>或粘贴 Base64，点击解码。</li><li>从右侧复制结果。</li></ol>
<h2>常见问题</h2>
<details><summary>Base64 是加密吗？</summary><p>不是，它只是编码，任何人都能解码。需要保密的内容请使用加密。</p></details>
<details><summary>支持 URL-safe Base64 吗？</summary><p>本工具使用标准字符表。如果服务要求 URL-safe，请自行把 + 换成 -，把 / 换成 _。</p></details>`,
  },
  'unix-timestamp-converter': {
    title: 'Unix 时间戳转换 — 免费在线 | Oh My Share',
    description: '把 Unix 时间戳转换为 UTC、ISO 8601 和本地时间，或把本地日期时间转换回 Unix 时间戳。',
    h1: 'Unix 时间戳转换',
    lead: '把秒或毫秒时间戳转换成人能读懂的日期时间，也可以把本地日期转换回时间戳。',
    toolHtml: `<div class="tool-shell" data-ts-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>Unix 时间戳</span><input data-ts-input type="text" inputmode="numeric" placeholder="例如 1765764000"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-ts-to-date>转换为日期</button>
      <button type="button" class="btn" data-ts-now>使用当前时间</button>
    </div>
    <label class="tool-field" style="margin-top:16px"><span>本地日期和时间</span><input data-ts-date type="datetime-local"></label>
    <div class="tool-actions">
      <button type="button" class="btn" data-ts-to-ts>转换为时间戳</button>
    </div>
    <p class="tool-status" data-ts-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">结果</p>
    <pre class="tool-code" data-ts-output></pre>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>Unix 时间是从 1970-01-01 00:00:00 UTC 起经过的秒数。API、日志和 JWT 经常使用它；这个工具把它变成可读日期，也能反向转换。</p>
<h2>怎么用</h2>
<ol><li>粘贴 Unix 时间戳，点击转换为日期。</li><li>或选择本地日期时间，点击转换为时间戳。</li><li>自动识别秒和毫秒。</li></ol>
<h2>常见问题</h2>
<details><summary>显示的是哪个时区？</summary><p>ISO 和 UTC 不受时区影响；本地时间使用浏览器的时区。</p></details>
<details><summary>支持毫秒吗？</summary><p>支持。大于 10^12 的值会按毫秒处理。</p></details>`,
  },

  'regex-tester': {
    title: '正则表达式测试 — 免费在线 JavaScript 正则工具 | Oh My Share',
    description: '在浏览器中测试 JavaScript 正则表达式。查看匹配结果、位置和捕获分组，支持全局、忽略大小写和多行 flags。',
    h1: '正则表达式测试',
    lead: '输入正则表达式和测试文本，查看匹配结果、位置和分组。全部在浏览器本地运行。',
    toolHtml: `<div class="tool-shell" data-re-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>模式</span><input data-re-pattern type="text" value="\\b\\w{4,}\\b" spellcheck="false" placeholder="正则表达式"></label>
    <div class="tool-actions" aria-label="Flags">
      <label><input type="checkbox" data-re-flag="g" checked> g</label>
      <label><input type="checkbox" data-re-flag="i"> i</label>
      <label><input type="checkbox" data-re-flag="m"> m</label>
      <label><input type="checkbox" data-re-flag="s"> s</label>
      <label><input type="checkbox" data-re-flag="u"> u</label>
    </div>
    <label class="tool-field" style="margin-top:14px"><span>测试文本</span><textarea data-re-text rows="8" spellcheck="false">Oh My Share makes HTML easy to share in 2026.</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-re-run>测试</button>
      <button type="button" class="btn" data-re-copy>复制匹配结果</button>
    </div>
    <p class="tool-status" data-re-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">匹配结果</p>
    <pre class="tool-code" data-re-output></pre>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>正则表达式只靠阅读很难调试。这个测试器用 JavaScript 的 <code>RegExp</code> 运行示例文本，并输出每个匹配、位置和捕获分组。</p>
<h2>怎么用</h2>
<ol><li>输入模式，不要带两边的斜杠。</li><li>勾选需要的 flags（g、i、m、s、u）。</li><li>粘贴测试文本，点击测试。</li></ol>
<h2>常见问题</h2>
<details><summary>支持 lookbehind 吗？</summary><p>取决于浏览器引擎。新版 Chrome、Safari 和 Firefox 支持；很旧的浏览器可能不支持。</p></details>
<details><summary>为什么匹配数量有限制？</summary><p>能匹配空字符串的全局正则会无限循环，所以测试器最多输出 200 个匹配，保护标签页。</p></details>`,
  },
  'hash-generator': {
    title: '哈希生成器 — 在线 SHA-256、SHA-512、SHA-1 | Oh My Share',
    description: '在浏览器中使用 Web Crypto 把文本生成 SHA-256、SHA-512 和 SHA-1 哈希。免费、本地运行、方便复制。',
    h1: '哈希生成器',
    lead: '把文本转换成 SHA-256、SHA-512 或 SHA-1 摘要，使用 Web Crypto 在本地计算。',
    toolHtml: `<div class="tool-shell" data-hash-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>文本</span><textarea data-hash-input rows="9" spellcheck="false">hello</textarea></label>
    <label class="tool-field"><span>算法</span><select data-hash-algo><option value="SHA-256">SHA-256</option><option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1</option></select></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-hash-run>生成哈希</button>
      <button type="button" class="btn" data-hash-copy>复制哈希</button>
    </div>
    <p class="tool-status" data-hash-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">十六进制摘要</p>
    <pre class="tool-code" data-hash-output></pre>
    <p class="tools-note">哈希是单向指纹，不是加密。SHA-1 仅保留用于兼容旧校验。</p>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>加密哈希把任意输入变成固定长度的指纹。SHA-256 是校验和与签名的常见默认值；SHA-512 生成更长摘要；SHA-1 只用于兼容旧系统。</p>
<h2>怎么用</h2>
<ol><li>输入或粘贴要计算指纹的文本。</li><li>选择算法。</li><li>复制十六进制摘要。</li></ol>
<h2>常见问题</h2>
<details><summary>哈希是加密吗？</summary><p>不是。哈希是单向的，无法解密回原文；需要恢复内容时请使用加密。</p></details>
<details><summary>支持 MD5 吗？</summary><p>不支持。Web Crypto 不提供 MD5，新项目应优先使用 SHA-256。</p></details>`,
  },
  'uuid-generator': {
    title: 'UUID 生成器 — 免费在线随机 UUID v4 | Oh My Share',
    description: '在浏览器中生成一个或多个随机 UUID v4，复制全部或单个标识符。免费、无需注册。',
    h1: 'UUID 生成器',
    lead: '批量生成随机 UUID v4 标识符，并按每行一个复制。',
    toolHtml: `<div class="tool-shell" data-uuid-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>生成数量</span><input data-uuid-count type="number" min="1" max="100" value="5"></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-uuid-run>生成</button>
      <button type="button" class="btn" data-uuid-copy>复制全部</button>
    </div>
    <p class="tool-status" data-uuid-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">UUID 列表</p>
    <pre class="tool-code" data-uuid-output></pre>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>UUID v4 是 128 位随机标识符，适合用作数据库键、请求 ID 和文件名。这个生成器使用浏览器加密随机源，一次最多生成 100 个。</p>
<h2>怎么用</h2>
<ol><li>设置需要的数量。</li><li>点击生成。</li><li>复制列表，每行一个 UUID。</li></ol>
<h2>常见问题</h2>
<details><summary>这些 UUID 是随机的吗？</summary><p>是。浏览器支持时使用 <code>crypto.randomUUID()</code>；否则使用 Web Crypto 随机源并设置 v4 版本位。</p></details>
<details><summary>能当密钥用吗？</summary><p>UUID 是标识符，不是密码或 API Token。安全性依赖不可预测性时，请使用专用的密钥生成器。</p></details>`,
  },
  'url-encoder': {
    title: 'URL 编解码 — 免费在线 | Oh My Share',
    description: '在浏览器中把文本进行 URL 百分号编码，或把已编码的 URL 组件解码回可读文本，支持中文。',
    h1: 'URL 编解码',
    lead: '把文本编码后放进 URL 查询或路径，或把百分号编码的组件解码回可读文本。',
    toolHtml: `<div class="tool-shell" data-url-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>输入</span><textarea data-url-input rows="10" spellcheck="false">https://example.com/search?q=hello world&lang=中文</textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-url-encode>编码</button>
      <button type="button" class="btn" data-url-decode>解码</button>
      <button type="button" class="btn" data-url-copy>复制结果</button>
    </div>
    <p class="tool-status" data-url-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">结果</p>
    <pre class="tool-code" data-url-output></pre>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>URL 会保留空格、& 和非 ASCII 字符等特殊字符。百分号编码把文本转换成可以安全放进查询值或路径段的格式。本工具使用 JavaScript 的 <code>encodeURIComponent</code> 和 <code>decodeURIComponent</code>。</p>
<h2>怎么用</h2>
<ol><li>粘贴文本或 URL 组件。</li><li>点击编码进行转义，或点击解码读取百分号编码。</li><li>复制结果。</li></ol>
<h2>常见问题</h2>
<details><summary>应该编码整个 URL 吗？</summary><p>不要。请分别编码每个查询值；编码整个 URL 会把 <code>://</code> 也转义掉。这个工具用于要插入的那一段。</p></details>
<details><summary>为什么解码失败？</summary><p>百分号后面缺少合法十六进制位，例如单独的 <code>%</code> 或 <code>%ZZ</code>，都会导致解码失败。</p></details>`,
  },
  'jwt-decoder': {
    title: 'JWT 解码 — 在线查看 Header 与 Payload | Oh My Share',
    description: '在浏览器中解码 JWT 的 header 和 payload，查看声明和过期时间。不验证签名，也不会把 token 上传到服务器。',
    h1: 'JWT 解码',
    lead: '粘贴 JSON Web Token，查看 header、payload 和过期时间。不会上传；不验证签名。',
    toolHtml: `<div class="tool-shell" data-jwt-tool>
  <div class="tool-panel">
    <label class="tool-field"><span>JWT</span><textarea data-jwt-input rows="8" spellcheck="false" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."></textarea></label>
    <div class="tool-actions">
      <button type="button" class="btn btn-primary" data-jwt-run>解码</button>
      <button type="button" class="btn" data-jwt-copy>复制 JSON</button>
    </div>
    <p class="tool-status" data-jwt-status role="status" aria-live="polite"></p>
  </div>
  <div class="tool-preview">
    <p class="tool-preview-label">解码结果</p>
    <pre class="tool-code" data-jwt-output></pre>
    <p class="tools-note">解码不等于验证。签名未经服务端验证前，不要信任 token 里的任何声明。</p>
  </div>
</div>`,
    content: `<h2>这个工具做什么</h2>
<p>JWT 由点分隔的三部分组成：header、payload 和 signature。这个工具对前两部分做 Base64URL 解码，方便查看算法、声明和过期时间。</p>
<h2>怎么用</h2>
<ol><li>把 JWT 粘贴到输入框。</li><li>点击解码查看 header 和 payload。</li><li>如果存在 <code>exp</code> 声明，会显示过期时间以及是否已过期。</li></ol>
<h2>常见问题</h2>
<details><summary>会验证签名吗？</summary><p>不会，只做解码。信任声明之前，请在服务端验证签名和声明。</p></details>
<details><summary>粘贴生产 token 安全吗？</summary><p>解码在浏览器本地完成，不会发送到服务器。但仍应把真实 token 当作密钥，避免粘贴进不可信工具。</p></details>`,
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
    title: 'Free Developer & Text Tools | Oh My Share',
    description: 'JSON formatter, Base64 encoder, Unix timestamp converter, regex tester, hash generator, UUID, URL encoder, JWT decoder and Markdown to HTML. Free in your browser.',
    kicker: 'Browser utilities',
    h1: 'Small tools that finish the job.',
    lead: 'Fast, private, browser-only utilities for developers and writers. No signup, no upload; copy the result and go.',
    note: 'No account is required. All processing stays in your browser; nothing is sent to a server.',
    cta: 'Open tool →',
    breadcrumb: 'Tools',
    schemaName: 'Free developer and text tools',
    schemaDescription: 'Browser-based utilities for JSON, encoding, time, regular expressions, hashing, identifiers and Markdown.',
  },
  zh: {
    title: '免费开发者与文本工具 | Oh My Share',
    description: 'JSON 格式化、Base64 编解码、Unix 时间戳转换、正则测试、哈希生成、UUID、URL 编解码、JWT 解码和 Markdown 转 HTML。浏览器本地运行，免费。',
    kicker: '浏览器工具',
    h1: '能把事情做完的小工具。',
    lead: '给开发者和写作者的快速、隐私、纯浏览器工具。无需注册、无需上传，复制结果就能用。',
    note: '不需要账号。所有处理都在浏览器本地完成，不会发送到服务器。',
    cta: '打开工具 →',
    breadcrumb: '工具',
    schemaName: '免费开发者与文本工具',
    schemaDescription: '用于 JSON、编码、时间、正则、哈希、标识符和 Markdown 的浏览器本地工具。',
  },
};;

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
