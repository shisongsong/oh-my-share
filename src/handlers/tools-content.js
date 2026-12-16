export const TOOL_LIST = [
  {
    slug: 'json-formatter',
    kicker: 'Data',
    kickerZh: '数据',
    name: 'JSON Workbench',
    nameZh: 'JSON 工作台',
    desc: 'Validate, format, minify and explore JSON with exact error positions, a collapsible tree and file drop.',
    descZh: '校验、格式化、压缩和浏览 JSON，提供精确报错位置、可折叠树视图和文件拖放。',
    features: ['Line/column errors with jump-to-line', 'Collapsible tree with filter and copy', 'Pretty, minified, sort keys, upload/drop'],
    featuresZh: ['行列级报错，一键跳到错误行', '可折叠树视图，支持筛选与复制', '格式化、压缩、键排序、上传/拖放'],
  },
  {
    slug: 'regex-tester',
    kicker: 'Text',
    kickerZh: '文本',
    name: 'Regex Workbench',
    nameZh: '正则工作台',
    desc: 'Test JavaScript regex live with highlighted matches, numbered and named groups, replace preview and runaway protection.',
    descZh: '实时测试 JavaScript 正则，突出显示匹配、编号与命名分组、替换预览，并防止回溯卡死。',
    features: ['Live match highlighting in your text', 'Capture groups + replacement preview', '1-second timeout, presets, cheat sheet, JS snippet'],
    featuresZh: ['测试文本内实时高亮匹配', '捕获分组 + 替换预览', '1 秒超时保护、示例、速查表、JS 代码'],
  },
  {
    slug: 'jwt-decoder',
    kicker: 'Security',
    kickerZh: '安全',
    name: 'JWT Inspector',
    nameZh: 'JWT 检查器',
    desc: 'Decode header and claims, check expiry, and verify HS/RS/PS/ES signatures locally with a secret, PEM, JWK or JWKS.',
    descZh: '解码 header 与 claims、检查过期时间，并用密钥、PEM、JWK 或 JWKS 在本地验证 HS/RS/PS/ES 签名。',
    features: ['Human-readable claims and time checks', 'Local HS256/384/512 + RS/PS/ES verification', 'PEM, JWK, JWKS and security warnings'],
    featuresZh: ['可读的声明与时间校验', '本地验证 HS256/384/512 与 RS/PS/ES', '支持 PEM、JWK、JWKS 和安全提示'],
  },
  {
    slug: 'base64-encoder',
    kicker: 'Encoding',
    kickerZh: '编码',
    name: 'Base64 Studio',
    nameZh: 'Base64 工作室',
    desc: 'Encode and decode UTF-8 text, files, images and data URIs with URL-safe output and binary file decoding.',
    descZh: '编解码 UTF-8 文本、文件、图片和 Data URI，支持 URL-safe 输出与二进制文件还原。',
    features: ['Live text encode/decode with Unicode', 'Files + images, preview and Data URI', 'URL-safe, 76-char lines, decode to file'],
    featuresZh: ['实时文本编解码，支持中文和 emoji', '文件与图片，预览和 Data URI', 'URL-safe、76 字符换行、解码回文件'],
  },  {
    slug: 'diff-checker',
    kicker: 'Compare',
    kickerZh: '对比',
    name: 'Diff Checker',
    nameZh: '文本对比',
    desc: 'Compare two texts or files live with side-by-side and unified views, word-level highlights, ignore rules and patch export.',
    descZh: '实时对比两段文本或文件，支持并排/统一视图、词级高亮、忽略规则和补丁导出。',
    features: ['Side-by-side + unified live diff', 'Word-level highlights and ignore options', 'File upload/drop, swap, copy/download patch'],
    featuresZh: ['并排与统一视图实时对比', '词级高亮与忽略空白/大小写', '文件上传/拖放、交换、复制/下载补丁'],
  },
  {
    slug: 'cron-generator',
    kicker: 'Time',
    kickerZh: '时间',
    name: 'Cron Workbench',
    nameZh: 'Cron 工作台',
    desc: 'Explain, validate and build 5-field cron expressions with presets, next run times, timezone selection and OR-rule warnings.',
    descZh: '解释、校验和生成 5 字段 cron 表达式，提供预设、下次运行时间、时区选择和 OR 规则提醒。',
    features: ['Plain-language schedule explanation', 'Next 8 runs in local time or UTC', 'Presets, named ranges, field breakdown, copy'],
    featuresZh: ['自然语言解释表达式含义', '本地时间或 UTC 的下 8 次运行时间', '预设、命名范围、字段拆解、一键复制'],
  },

];

export const TOOLS = {
  'json-formatter': {
    category: 'DeveloperApplication',
    title: 'JSON Workbench — Validate, Format & Explore JSON | Oh My Share',
    description: 'Format, validate and explore JSON in your browser. Line/column errors, tree view, sort keys, minify, file upload and keyboard shortcuts. Nothing uploaded.',
    h1: 'JSON Workbench',
    lead: 'Paste or drop JSON to validate it, format it, explore it as a tree and fix syntax errors with line and column positions.',
    content: `<h2>What this JSON workbench does</h2>
<p>It turns raw JSON into something you can read, check and navigate. Valid input is formatted with live syntax highlighting and a line-numbered gutter; invalid input shows a clear error message, line and column, and a button that jumps straight to the failure point.</p>
<h2>Built for repeated work</h2>
<ul>
  <li><strong>Precision editing</strong> — <code>Pretty</code> and <code>Minified</code> modes, 2/4-space or tab indentation, and optional recursive key sorting.</li>
  <li><strong>Explore the structure</strong> — switch to Tree to expand objects and arrays, filter by key or value, and copy any leaf value.</li>
  <li><strong>No copy-paste friction</strong> — upload or drop a <code>.json</code>/<code>.txt</code>/<code>.log</code> file, paste from the clipboard, then copy or download the result.</li>
  <li><strong>Keyboard ready</strong> — <code>Cmd/Ctrl+Enter</code> formats, <code>Cmd/Ctrl+Shift+M</code> minifies, <code>Cmd/Ctrl+S</code> downloads.</li>
</ul>
<h2>Privacy and limits</h2>
<p>Parsing, formatting and tree rendering happen entirely in your browser. The workbench keeps live typing responsive with an 8 MB input guard and renders at most 5,000 tree nodes; the Code view still contains the complete formatted output.</p>
<h2>FAQ</h2>
<details><summary>Does it upload my JSON?</summary><p>No. Everything runs locally in this tab and nothing is sent to a server.</p></details>
<details><summary>Why does it say the input is too large?</summary><p>Live formatting is disabled above 8 MB to keep the tab responsive. Trim the document or split it into smaller pieces.</p></details>
<details><summary>Are numbers and duplicate keys preserved exactly?</summary><p>It uses the browser’s native JSON parser, the same behavior as JSON.parse/JSON.stringify in JavaScript. Integers beyond JavaScript’s safe range may lose precision, and duplicate object keys keep the last value. Use a specialized parser if you need lossless big-number handling.</p></details>`,
  },
  'regex-tester': {
    category: 'DeveloperApplication',
    title: 'Regex Workbench — Live JavaScript Regex Tester | Oh My Share',
    description: 'Test JavaScript regex live with highlighted matches, named groups, replace preview and a cheat sheet. Runaway patterns stop after 1 second. Runs locally.',
    h1: 'Regex Workbench',
    lead: 'Write a JavaScript regular expression, see every match highlighted as you type, inspect capture groups and preview replacements.',
    content: `<h2>What this regex workbench does</h2>
<p>It runs your pattern against test text using the browser’s native JavaScript <code>RegExp</code> engine — the same behavior you get in front-end code and Node.js. Matches light up inline, the results panel lists positions and groups, and the Replace tab previews <code>String.replace</code> output before you change real data.</p>
<h2>Designed for daily regex work</h2>
<ul>
  <li><strong>Live feedback</strong> — matches highlight as you edit; toggle <code>g</code>, <code>i</code>, <code>m</code>, <code>s</code>, <code>u</code> and <code>y</code> with one click.</li>
  <li><strong>Groups that make sense</strong> — numbered captures and named groups such as <code>$&lt;year&gt;</code> are shown for every match; click a match number to select it in the test text.</li>
  <li><strong>Replace preview</strong> — test <code>$1</code>, <code>$&lt;name&gt;</code>, <code>$&amp;</code> and <code>$$</code> substitutions and copy the rewritten text.</li>
  <li><strong>Reference and snippets</strong> — click a token in the Reference tab to insert it into the pattern, or copy a ready-to-paste JavaScript snippet.</li>
  <li><strong>Runaway protection</strong> — matching runs in a Web Worker and is stopped after 1 second, so catastrophic backtracking cannot freeze the tab.</li>
</ul>
<h2>Limits and accuracy</h2>
<p>Highlighting stops at 1,000 matches (the counter and JSON export stay accurate for what was collected) and the match list displays the first 200. Enter the pattern without surrounding slashes, and pick flags with the toggle buttons.</p>
<h2>FAQ</h2>
<details><summary>Which regex flavor is used?</summary><p>The current browser’s JavaScript regex engine. Modern Chrome, Firefox and Safari support named groups, lookbehind and Unicode property escapes. If a feature is unsupported, the browser returns the exact error message here.</p></details>
<details><summary>My pattern gets stopped after one second — why?</summary><p>Some patterns backtrack exponentially on certain inputs. The worker is terminated after 1 second to keep the page responsive. Simplify nested quantifiers, anchor the pattern, or narrow the test text.</p></details>
<details><summary>Does the replace preview honor the g flag?</summary><p>Yes. It uses JavaScript’s <code>String.replace</code>: with <code>g</code> every match is replaced; without it only the first match is replaced.</p></details>`,
  },
  'jwt-decoder': {
    category: 'DeveloperApplication',
    title: 'JWT Inspector — Decode & Verify Tokens Locally | Oh My Share',
    description: 'Inspect JWT header, claims and expiry, then verify HS/RS/PS/ES signatures locally with a secret, PEM public key, JWK or JWKS. Tokens never leave your browser.',
    h1: 'JWT Inspector',
    lead: 'Decode a JWT, read its claims and time checks, then verify the signature locally with your own key — nothing is uploaded.',
    content: `<h2>What this JWT inspector does</h2>
<p>Paste a JSON Web Token to see its header, payload and human-readable claims. It highlights expiry and not-before times, flags risky headers such as <code>alg: none</code>, and separates decoding from signature verification so you always know whether the token’s authenticity was actually checked.</p>
<h2>Local signature verification</h2>
<ul>
  <li><strong>HMAC</strong> — HS256, HS384 and HS512 with a UTF-8, Base64 or Base64URL shared secret.</li>
  <li><strong>RSA</strong> — RS256/384/512 and PS256/384/512 with an SPKI PEM public key (<code>BEGIN PUBLIC KEY</code>), a public JWK, or a JWKS JSON object matched by <code>kid</code>.</li>
  <li><strong>ECDSA</strong> — ES256/384/512 with P-256/P-384/P-521 public keys in the same formats.</li>
  <li><strong>Exact signed bytes</strong> — verification checks the original <code>header.payload</code> segments, not reformatted JSON.</li>
</ul>
<p>Verification uses the browser’s WebCrypto API. The token, secret and keys stay in memory in this tab; no remote JWKS URL is fetched automatically. Private keys and private JWK material are rejected with a clear message.</p>
<h2>What it does not do</h2>
<p>Decoding does not prove trust, and a valid signature does not mean the token is authorized for your app. Issuer, audience, scopes and revocation must be validated by your server with a fixed algorithm allowlist. This tool never decrypts encrypted JWE tokens (five segments).</p>
<h2>FAQ</h2>
<details><summary>Is it safe to paste a production token?</summary><p>Decoding and verification run locally in your browser and nothing is uploaded or stored. Still treat real tokens as live credentials: clipboard history and screenshots can leak them.</p></details>
<details><summary>Why does signature verification fail?</summary><p>The key, algorithm or exact token bytes do not match. Check whether the secret is UTF-8, Base64 or Base64URL, make sure you pasted a public key rather than a private key, and verify that the header <code>alg</code> matches the key type.</p></details>
<details><summary>Does it validate issuer or audience?</summary><p>No. It only decodes claims, displays time checks and verifies the cryptographic signature. Issuer, audience, permissions and revocation must be enforced by your application server.</p></details>`,
  },
  'base64-encoder': {
    category: 'DeveloperApplication',
    title: 'Base64 Studio — Text, Files, Images & Data URI | Oh My Share',
    description: 'Encode and decode Base64 live, including UTF-8 text, files, images and data URIs. URL-safe output, 76-character lines and binary file decoding, all in your browser.',
    h1: 'Base64 Studio',
    lead: 'Convert text, files and images to Base64 or Data URIs, and decode Base64 back to readable text or a downloadable file.',
    content: `<h2>What this Base64 studio does</h2>
<p>It handles the cases a single text box misses. Text mode encodes and decodes UTF-8 live, including Chinese and emoji. File mode encodes dropped files and images, previews images, and gives you both the Base64 text and a ready-to-use Data URI.</p>
<h2>Workflows it supports</h2>
<ul>
  <li><strong>Text and tokens</strong> — encode or decode live, swap input and output, and handle standard Base64, Base64URL and data URIs.</li>
  <li><strong>Files and images</strong> — drag in a file up to 20 MB, see its size and type, preview images, copy Base64 or Data URI, and download the encoded text.</li>
  <li><strong>Binary back to a file</strong> — paste Base64 or a Data URI into the file decoder and download the original bytes with the right extension.</li>
  <li><strong>Output options</strong> — URL-safe alphabet (<code>-</code> and <code>_</code>, no padding) and optional 76-character line wrapping.</li>
</ul>
<h2>Validation and privacy</h2>
<p>Invalid characters, broken padding and impossible lengths produce specific errors instead of silently returning garbage. Decoding to text uses strict UTF-8; binary results are sent to File mode’s download workflow. All processing stays in your browser.</p>
<h2>FAQ</h2>
<details><summary>Is Base64 encryption?</summary><p>No. It is a reversible encoding; anyone can decode it. Use encryption when content must stay private.</p></details>
<details><summary>Why does text decoding say the bytes are not UTF-8?</summary><p>The Base64 may represent an image, PDF or other binary file. Switch to File &amp; image mode and use the “Decode Base64 or Data URI to a file” section.</p></details>
<details><summary>Can I decode URL-safe Base64?</summary><p>Yes. Decoding accepts both standard and URL-safe alphabets, with or without padding, and ignores whitespace.</p></details>`,
  },  'diff-checker': {
    category: 'DeveloperApplication',
    title: 'Diff Checker — Compare Text & Files Live in Your Browser | Oh My Share',
    description: 'Compare two texts or files live with side-by-side and unified diff, word-level highlighting, ignore whitespace/case, file upload and patch export. Runs locally.',
    h1: 'Diff Checker',
    lead: 'Paste or drop two versions to see exactly what changed — side-by-side or unified, with word-level highlights and a copyable patch.',
    content: `<h2>What this diff checker does</h2>
<p>It compares two blocks of text line by line and shows additions, deletions and modifications as you type. Changed lines are paired and compared word by word, so a single edited value stands out instead of repainting the whole line.</p>
<h2>Built for real comparisons</h2>
<ul>
  <li><strong>Two views</strong> — side-by-side for reading two versions together, unified for a compact git-style stream; mobile defaults to unified.</li>
  <li><strong>Precise results</strong> — line numbers on both sides, word-level delete/insert marks, and options to ignore whitespace or letter case.</li>
  <li><strong>Practical inputs and outputs</strong> — upload or drag files (up to 2 MB and 5,000 lines per side), swap sides, copy a unified patch or download a <code>.patch</code> file.</li>
  <li><strong>Keyboard ready</strong> — <code>Cmd/Ctrl+Enter</code> compares immediately and <code>Cmd/Ctrl+S</code> downloads the patch.</li>
</ul>
<h2>Private by default</h2>
<p>Comparison happens entirely in your browser. Text and files are never uploaded or stored; only anonymous usage counters are sent when you interact with the tool. Very large dissimilar inputs automatically fall back to a coarser line match instead of freezing the tab.</p>
<h2>FAQ</h2>
<details><summary>Does it upload my text or files?</summary><p>No. The diff runs locally in the tab. File uploads are read through the browser File API and never sent to a server.</p></details>
<details><summary>What do the ignore options do?</summary><p>Ignore whitespace treats lines that differ only by collapsed or surrounding spaces/tabs as equal. Ignore case compares letters without regard to uppercase/lowercase. The original text is still displayed in the diff.</p></details>
<details><summary>Is this the same as git diff?</summary><p>The comparison algorithm is line-based like git diff and the exported patch uses unified diff format with context lines. It is intended for reviewing and sharing changes, not as a replacement for testing <code>git apply</code> on binary files.</p></details>`,
  },
  'cron-generator': {
    category: 'DeveloperApplication',
    title: 'Cron Workbench — Cron Expression Generator & Next Run Times | Oh My Share',
    description: 'Explain, validate and build standard 5-field cron expressions with presets, plain-language meaning, next 8 run times in local time or UTC, and timezone-aware preview.',
    h1: 'Cron Workbench',
    lead: 'Write or pick a cron schedule, read it in plain language and check the next eight run times before you save it.',
    content: `<h2>What this cron workbench does</h2>
<p>It parses standard five-field Unix cron expressions (<code>minute hour day-of-month month weekday</code>), explains what they mean, and calculates the next eight run times in your local timezone or UTC. Invalid fields are called out by name with the allowed range.</p>
<h2>Workflow</h2>
<ul>
  <li><strong>Start from a preset or type your own</strong> — every 5 minutes, hourly, daily, weekdays at 09:00, monthly, yearly and more; edit any field directly.</li>
  <li><strong>See the meaning</strong> — field cards break the expression into minute, hour, day, month and weekday; click any card to select it in the input.</li>
  <li><strong>Check real dates</strong> — next eight runs with weekday and relative time; switch between local timezone and UTC.</li>
  <li><strong>Understand the gotchas</strong> — named months/weekdays, ranges, lists and steps (<code>*/15</code>, <code>1-5</code>) are supported, and the page explicitly warns when day-of-month and weekday both use cron's OR rule.</li>
</ul>
<h2>Supported syntax and limits</h2>
<p>Supported: standard 5-field expressions, <code>@hourly</code>/<code>@daily</code>/<code>@weekly</code>/<code>@monthly</code>/<code>@yearly</code>, names (<code>JAN</code>–<code>DEC</code>, <code>SUN</code>–<code>SAT</code>), lists, ranges, steps and day-of-week <code>0</code>/<code>7</code> as Sunday. Not supported: Quartz 6/7-field seconds/year expressions, <code>L</code>, <code>W</code>, <code>#</code>, and <code>CRON_TZ</code> directives. Always confirm timezone and dialect in your target scheduler.</p>
<h2>FAQ</h2>
<details><summary>Which timezone are the next runs shown in?</summary><p>Choose local browser timezone or UTC with the timezone selector. The selected zone is shown next to the results; cron itself does not store a timezone, so your server or scheduler setting decides when it actually runs.</p></details>
<details><summary>Why does 0 0 1 * 1 run on Mondays too?</summary><p>In standard cron, when both day-of-month and weekday are restricted, a job runs if <em>either</em> field matches (OR, not AND). The tool highlights this rule; use a single restricted field if you need an exact date.</p></details>
<details><summary>Does it run my job?</summary><p>No. It only validates and previews the schedule locally in your browser. It sends no schedule or command anywhere.</p></details>`,
  },

};

export const TOOLS_ZH = {
  'json-formatter': {
    title: 'JSON 工作台 — 校验、格式化与浏览 | Oh My Share',
    description: '在浏览器中格式化、校验和浏览 JSON：精确行列报错、树视图、键排序、压缩、文件上传和快捷键，所有内容不会上传。',
    h1: 'JSON 工作台',
    lead: '粘贴或拖入 JSON，校验语法、格式化阅读、用树视图浏览结构，并在出错时直接跳到具体行列。',
    content: `<h2>这个 JSON 工作台做什么</h2>
<p>把原始 JSON 变成可读、可查、可导航的数据。合法输入会实时格式化，带语法高亮和行号；非法输入会给出明确报错、行列位置，以及直接跳到错误位置的按钮。</p>
<h2>为重复使用而设计</h2>
<ul>
  <li><strong>精确编辑</strong> — 支持「格式化 / 压缩」、2/4 空格或 Tab 缩进，以及可选的递归键排序。</li>
  <li><strong>浏览结构</strong> — 切换到树视图展开对象和数组，按键或值筛选，并复制任意叶子节点的值。</li>
  <li><strong>减少复制粘贴</strong> — 上传或拖入 <code>.json</code>/<code>.txt</code>/<code>.log</code>，从剪贴板粘贴，再复制或下载结果。</li>
  <li><strong>键盘快捷键</strong> — <code>Cmd/Ctrl+Enter</code> 格式化，<code>Cmd/Ctrl+Shift+M</code> 压缩，<code>Cmd/Ctrl+S</code> 下载。</li>
</ul>
<h2>隐私与限制</h2>
<p>解析、格式化和树渲染完全在浏览器本地完成。为保证实时输入流畅，超过 8 MB 的输入会停止实时格式化，树视图最多显示 5,000 个节点；代码视图仍保留完整格式化结果。</p>
<h2>常见问题</h2>
<details><summary>会上传我的 JSON 吗？</summary><p>不会。所有处理都在当前标签页本地完成，不会发送到服务器。</p></details>
<details><summary>为什么提示输入过大？</summary><p>超过 8 MB 时为保证页面不卡顿会关闭实时格式化，请精简文档或拆分处理。</p></details>
<details><summary>数字和重复键会完全保留吗？</summary><p>使用浏览器原生 JSON 解析器，行为与 JavaScript 的 JSON.parse/JSON.stringify 一致。超出 JavaScript 安全范围的整数可能丢失精度，重复对象键会保留最后一个值。需要无损大整数请使用专门的解析器。</p></details>`,
  },
  'regex-tester': {
    title: '正则工作台 — 实时 JavaScript 正则测试 | Oh My Share',
    description: '实时测试 JavaScript 正则：高亮匹配、命名分组、替换预览和速查表。危险模式 1 秒自动中止，全部在浏览器本地运行。',
    h1: '正则工作台',
    lead: '输入 JavaScript 正则表达式，实时查看匹配高亮、捕获分组，并在替换前预览结果。',
    content: `<h2>这个正则工作台做什么</h2>
<p>使用浏览器原生 JavaScript <code>RegExp</code> 引擎运行你的模式——与前端代码和 Node.js 的行为一致。匹配会在测试文本中高亮，结果面板列出位置和分组，替换标签页可预览 <code>String.replace</code> 的结果，确认后再处理真实数据。</p>
<h2>为日常正则调试而设计</h2>
<ul>
  <li><strong>实时反馈</strong> — 编辑时立即高亮；一键切换 <code>g</code>、<code>i</code>、<code>m</code>、<code>s</code>、<code>u</code>、<code>y</code>。</li>
  <li><strong>清晰的分组</strong> — 每个匹配显示编号分组和命名分组（如 <code>$&lt;year&gt;</code>）；点击匹配编号可在测试文本中选中对应内容。</li>
  <li><strong>替换预览</strong> — 测试 <code>$1</code>、<code>$&lt;name&gt;</code>、<code>$&amp;</code>、<code>$$</code> 替换并复制结果。</li>
  <li><strong>速查表与代码片段</strong> — 在「参考」中点击 token 插入模式，或复制可直接使用的 JavaScript 代码。</li>
  <li><strong>防卡死</strong> — 匹配在 Web Worker 中运行，超过 1 秒自动终止，灾难性回溯不会冻结标签页。</li>
</ul>
<h2>限制与准确性</h2>
<p>高亮最多收集 1,000 个匹配（计数和 JSON 导出对应已收集的结果），匹配列表显示前 200 个。输入模式时不要带两侧斜杠，flags 用按钮切换。</p>
<h2>常见问题</h2>
<details><summary>使用哪种正则方言？</summary><p>当前浏览器的 JavaScript 正则引擎。现代 Chrome、Firefox 和 Safari 支持命名分组、后行断言和 Unicode 属性转义；不支持的语法会显示浏览器的原生错误。</p></details>
<details><summary>为什么模式运行 1 秒后被中止？</summary><p>某些模式在特定输入上会指数级回溯。Worker 在 1 秒后终止以保护页面，请减少嵌套量词、加锚点或缩小测试文本。</p></details>
<details><summary>替换预览遵守 g flag 吗？</summary><p>遵守。它使用 JavaScript 的 <code>String.replace</code>：带 <code>g</code> 替换全部匹配，不带只替换第一个。</p></details>`,
  },
  'jwt-decoder': {
    title: 'JWT 检查器 — 本地解码与验证 | Oh My Share',
    description: '查看 JWT header、claims 和过期时间，并用密钥、PEM 公钥、JWK 或 JWKS 在本地验证 HS/RS/PS/ES 签名。token 不会离开浏览器。',
    h1: 'JWT 检查器',
    lead: '解码 JWT、查看声明和时间状态，再用自己的密钥在本地验证签名——不会上传任何内容。',
    content: `<h2>这个 JWT 检查器做什么</h2>
<p>粘贴 JSON Web Token 查看 header、payload 和可读的 claims。它会突出显示过期时间、生效时间，标记 <code>alg: none</code> 等风险，并把「解码」与「签名验证」明确分开，让你始终知道真实性是否真的被验证过。</p>
<h2>本地签名验证</h2>
<ul>
  <li><strong>HMAC</strong> — 使用 UTF-8、Base64 或 Base64URL 共享密钥验证 HS256、HS384、HS512。</li>
  <li><strong>RSA</strong> — 使用 SPKI PEM 公钥（<code>BEGIN PUBLIC KEY</code>）、公钥 JWK 或按 <code>kid</code> 匹配的 JWKS JSON 验证 RS256/384/512 和 PS256/384/512。</li>
  <li><strong>ECDSA</strong> — 使用相同格式的 P-256/P-384/P-521 公钥验证 ES256/384/512。</li>
  <li><strong>基于原始签名内容</strong> — 验证的是原始 <code>header.payload</code> 段，而不是重新格式化后的 JSON。</li>
</ul>
<p>验证使用浏览器 WebCrypto API。token、密钥只存在于当前标签页内存中，不会自动请求远程 JWKS 地址；私钥或包含私钥材料的 JWK 会被拒绝并提示。</p>
<h2>它不做什么</h2>
<p>解码不代表可信，签名有效也不代表 token 有权访问你的应用。issuer、audience、权限和吊销仍需由服务端使用固定算法白名单校验。本工具不解密 5 段的加密 JWE token。</p>
<h2>常见问题</h2>
<details><summary>粘贴生产 token 安全吗？</summary><p>解码和验证在浏览器本地完成，不会上传或存储。但真实 token 应视为有效凭据，注意剪贴板历史和截图泄露。</p></details>
<details><summary>为什么签名验证失败？</summary><p>密钥、算法或 token 字节不匹配。请确认密钥编码是 UTF-8、Base64 还是 Base64URL，确认粘贴的是公钥而不是私钥，以及 header 中的 <code>alg</code> 与密钥类型一致。</p></details>
<details><summary>会验证 issuer 或 audience 吗？</summary><p>不会。它只解码 claims、显示时间检查并验证密码学签名。issuer、audience、权限与吊销必须由你的应用服务端执行。</p></details>`,
  },
  'base64-encoder': {
    title: 'Base64 工作室 — 文本、文件、图片与 Data URI | Oh My Share',
    description: '实时编解码 Base64，支持 UTF-8 文本、文件、图片和 Data URI，URL-safe 输出、76 字符换行和二进制文件还原，全部在本地完成。',
    h1: 'Base64 工作室',
    lead: '把文本、文件和图片转成 Base64 或 Data URI，并把 Base64 还原成可读文本或可下载文件。',
    content: `<h2>这个 Base64 工作室做什么</h2>
<p>它覆盖单一文本框做不到的场景。文本模式实时编解码 UTF-8，支持中文和 emoji；文件模式可对拖入的文件和图片编码、预览图片，并同时提供 Base64 文本和可直接使用的 Data URI。</p>
<h2>支持的工作流</h2>
<ul>
  <li><strong>文本与 token</strong> — 实时编码或解码、交换输入输出，兼容标准 Base64、Base64URL 和 data URI。</li>
  <li><strong>文件与图片</strong> — 拖入最大 20 MB 的文件，查看大小和类型，预览图片，复制 Base64 或 Data URI，下载编码文本。</li>
  <li><strong>二进制还原为文件</strong> — 粘贴 Base64 或 Data URI 到文件解码区，下载带正确扩展名的原始文件。</li>
  <li><strong>输出选项</strong> — URL-safe 字符表（<code>-</code>、<code>_</code>，无填充）和可选的 76 字符换行。</li>
</ul>
<h2>校验与隐私</h2>
<p>非法字符、错误填充和不可能的长度会给出具体错误，而不是悄悄返回乱码。</p>
<p>所有处理都在浏览器本地完成，不会上传任何内容。</p>
<h2>常见问题</h2>
<details><summary>Base64 是加密吗？</summary><p>不是。它是可逆编码，任何人都能解码。需要保密的内容请使用加密。</p></details>
<details><summary>为什么文本解码提示不是 UTF-8？</summary><p>这段 Base64 可能代表图片、PDF 或其他二进制文件。请切换到「文件与图片」模式，使用「Base64 或 Data URI 解码为文件」。</p></details>
<details><summary>能解码 URL-safe Base64 吗？</summary><p>可以。解码同时支持标准和 URL-safe 字符表，有无填充均可，并会忽略空白字符。</p></details>`,
  },  'diff-checker': {
    title: '文本对比工具 — 在线实时 Diff Checker | Oh My Share',
    description: '实时对比两段文本或文件，支持并排与统一视图、词级高亮、忽略空白/大小写、文件上传和补丁导出，全部在浏览器本地完成。',
    h1: '文本对比',
    lead: '粘贴或拖入两个版本，立即看到每一处改动——支持并排或统一视图、词级高亮和可复制补丁。',
    content: `<h2>这个文本对比工具做什么</h2>
<p>逐行比较两段文本，实时显示新增、删除和修改。修改的行会进一步做词级对比，只改了一个值也能一眼看出来，而不是整行标红。</p>
<h2>为真实对比场景设计</h2>
<ul>
  <li><strong>两种视图</strong> — 并排查看两个版本，或统一视图紧凑阅读；手机端默认统一视图。</li>
  <li><strong>精确结果</strong> — 两侧行号、词级删除/新增标记，可选忽略空白和大小写。</li>
  <li><strong>实用输入输出</strong> — 上传或拖入文件（每侧最大 2 MB / 5,000 行）、交换左右、复制统一补丁或下载 <code>.patch</code>。</li>
  <li><strong>键盘操作</strong> — <code>Cmd/Ctrl+Enter</code> 立即对比，<code>Cmd/Ctrl+S</code> 下载补丁。</li>
</ul>
<h2>默认本地处理</h2>
<p>对比完全在浏览器中完成，文本和文件不会上传或保存；只有你与工具交互时会发送匿名使用计数。极大且完全不同的输入会自动退化为较粗的行匹配，避免页面卡死。</p>
<h2>常见问题</h2>
<details><summary>会上传我的文本或文件吗？</summary><p>不会。对比在当前标签页本地完成，文件通过浏览器 File API 读取，不会发送到服务器。</p></details>
<details><summary>忽略选项具体做什么？</summary><p>忽略空白会把仅因空白/缩进不同的行视为相同；忽略大小写不区分字母大小写。对比结果仍显示原始文本。</p></details>
<details><summary>和 git diff 一样吗？</summary><p>对比算法同样基于行，导出的补丁使用带上下文行的 unified diff 格式，适合审阅和分享改动，但不替代对二进制文件执行 <code>git apply</code> 的验证。</p></details>`,
  },
  'cron-generator': {
    title: 'Cron 工作台 — Cron 表达式生成与下次运行时间 | Oh My Share',
    description: '解释、校验和生成标准 5 字段 cron 表达式：预设、自然语言含义、本地时间或 UTC 的下 8 次运行时间，并提醒 OR 规则等陷阱。',
    h1: 'Cron 工作台',
    lead: '输入或选择 cron 计划，用自然语言理解含义，并在保存前检查接下来 8 次运行时间。',
    content: `<h2>这个 Cron 工作台做什么</h2>
<p>解析标准 5 字段 Unix cron 表达式（<code>分钟 小时 日 月 星期</code>），解释其含义，并计算本地时区或 UTC 下接下来 8 次运行时间。无效字段会按字段名报错并提示合法范围。</p>
<h2>使用流程</h2>
<ul>
  <li><strong>从预设开始或直接输入</strong> — 每 5 分钟、每小时、每天、工作日 09:00、每月、每年等；每个字段都可直接编辑。</li>
  <li><strong>看懂含义</strong> — 字段卡片拆解分钟、小时、日、月、星期；点击卡片可在输入框中选中对应字段。</li>
  <li><strong>核对真实时间</strong> — 接下来 8 次运行时间、星期和相对时间；可切换本地时区与 UTC。</li>
  <li><strong>理解陷阱</strong> — 支持月份/星期名称、范围、列表和步长（<code>*/15</code>、<code>1-5</code>），当「日」和「星期」都受限时明确提示 cron 的 OR 规则。</li>
</ul>
<h2>支持语法与限制</h2>
<p>支持标准 5 字段表达式、<code>@hourly</code>/<code>@daily</code>/<code>@weekly</code>/<code>@monthly</code>/<code>@yearly</code>、名称（<code>JAN</code>–<code>DEC</code>、<code>SUN</code>–<code>SAT</code>）、列表、范围、步长，以及星期 <code>0</code>/<code>7</code> 表示周日。不支持 Quartz 6/7 字段秒/年表达式、<code>L</code>、<code>W</code>、<code>#</code> 和 <code>CRON_TZ</code> 指令。请始终在目标调度器中确认时区和语法方言。</p>
<h2>常见问题</h2>
<details><summary>下次运行时间用哪个时区？</summary><p>可以通过时区选择器切换本地浏览器时区或 UTC，选中的时区会显示在结果旁。cron 本身不保存时区，实际运行时间由服务器或调度器设置决定。</p></details>
<details><summary>为什么 0 0 1 * 1 在周一也会运行？</summary><p>在标准 cron 中，当日和星期同时受限时，满足任一条件就会运行（OR 而不是 AND）。工具会突出提示这一点；需要精确日期时请只限制其中一个字段。</p></details>
<details><summary>它会运行任务吗？</summary><p>不会。它只在浏览器本地校验和预览时间表，不会把计划或命令发送到任何地方。</p></details>`,
  },

};

export const INDEX_COPY = {
  en: {
    title: 'Developer Workbenches — Browser Tools for Real Work | Oh My Share',
    description: 'Browser workbenches built for real work: JSON, regex, JWT, Base64, text diff and cron. Local processing, keyboard ready, no signup.',
    kicker: 'Browser workbenches',
    h1: 'Focused tools. Built for real work.',
    lead: 'No sign-up, no upload, no clutter. Each workbench runs entirely in your browser and is built for the task you repeat — format JSON, debug regex, inspect JWTs, handle Base64, compare versions and check cron schedules.',
    note: 'No account is required. Input, tokens and keys stay in your browser; nothing is sent to our servers.',
    cta: 'Open workbench →',
    breadcrumb: 'Tools',
    trust: ['100% browser-local', 'Keyboard ready', 'Works on mobile', 'No sign-up'],
    schemaName: 'Developer workbenches by Oh My Share',
    schemaDescription: 'Browser-only developer workbenches with local processing.',
  },
  zh: {
    title: '开发者工作台 — 为真实工作打造的浏览器工具 | Oh My Share',
    description: '为真实工作打造的浏览器工作台：JSON、正则、JWT、Base64、文本对比和 Cron。本地处理、支持键盘、无需注册。',
    kicker: '浏览器工作台',
    h1: '主力工具，为真正的工作而生。',
    lead: '无需注册、无需上传、没有杂项。每个工作台都完全在浏览器中运行，针对重复任务打造——格式化 JSON、调试正则、检查 JWT、处理 Base64、对比文本版本、校验 Cron 计划。',
    note: '不需要账号。输入内容、token 和密钥都留在浏览器中，不会发送到我们的服务器。',
    cta: '打开工作台 →',
    breadcrumb: '工具',
    trust: ['100% 浏览器本地', '支持键盘操作', '适配手机', '无需注册'],
    schemaName: 'Oh My Share 开发者工作台',
    schemaDescription: '浏览器本地运行的开发者工作台。',
  },
};
