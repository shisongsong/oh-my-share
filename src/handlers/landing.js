// Landing pages — share the same design system as the homepage
import { getCurrentUser } from '../auth.js';
import { renderNav, renderFooter, breadcrumbs, accountActionHtml } from '../ui/theme.js';
import { renderDocument } from '../ui/render-document.js';
import { I18N } from '../i18n.js';

const BASE_URL = 'https://openanthropic.com';

const LANDING_CSS = `
.landing-hero {
  position: relative;
  padding: 72px var(--space-5) 44px;
  text-align: center;
  overflow: hidden;
}

.landing-hero::before {
  content: '';
  position: absolute;
  top: -180px;
  left: 50%;
  transform: translateX(-50%);
  width: 900px;
  height: 460px;
  pointer-events: none;
  background:
    radial-gradient(420px 240px at 35% 40%, rgba(163,77,44,0.12), transparent 70%),
    radial-gradient(420px 240px at 65% 45%, rgba(79,107,82,0.10), transparent 70%);
}

.landing-hero-inner {
  position: relative;
  max-width: 720px;
  margin: 0 auto;
}

.landing-hero h1 {
  font-size: clamp(34px, 5vw, 52px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin-bottom: var(--space-4);
}

.landing-hero p {
  font-size: clamp(16px, 2vw, 18px);
  line-height: 1.5;
  color: var(--color-text-secondary);
  max-width: 560px;
  margin: 0 auto;
}

.landing-content {
  position: relative;
  max-width: 760px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-5) var(--space-8);
}

.landing-related {
  margin-top: var(--space-8);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border);
}

.landing-related h2 {
  font-size: 16px;
  margin: 0 0 var(--space-3);
}

.landing-related a {
  display: inline-block;
  margin: 0 var(--space-4) var(--space-2) 0;
  font-size: 14.5px;
  color: var(--color-accent-strong);
  text-decoration: none;
}

.landing-related a:hover {
  text-decoration: underline;
}

.landing-content h2 {
  font-size: clamp(22px, 3vw, 27px);
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: var(--space-10) 0 var(--space-4);
}

.landing-content h2:first-child {
  margin-top: 0;
}

.landing-content h3 {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.01em;
  margin: var(--space-6) 0 var(--space-3);
}

.landing-content p {
  font-size: 15px;
  line-height: 1.65;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-4);
}

.landing-content ul,
.landing-content ol {
  margin: var(--space-3) 0 var(--space-5);
  padding-left: 22px;
}

.landing-content li {
  font-size: 15px;
  line-height: 1.7;
  color: var(--color-text-secondary);
  margin-bottom: 6px;
}

.landing-content li strong,
.landing-content p strong {
  color: var(--color-text);
  font-weight: 600;
}

.landing-content table {
  width: 100%;
  border-collapse: collapse;
  margin: var(--space-5) 0;
  border: 1px solid var(--color-hairline);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-card);
}

.landing-content th,
.landing-content td {
  padding: 13px 16px;
  text-align: left;
  font-size: 14px;
  border-bottom: 1px solid var(--color-hairline);
}

.landing-content th {
  background: var(--color-fill);
  font-weight: 600;
  color: var(--color-text);
}

.landing-content td {
  color: var(--color-text-secondary);
  background: var(--color-surface);
}

.landing-content tr:last-child td {
  border-bottom: none;
}

.landing-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: var(--space-6);
}

a.lang-switch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}

.landing-viewer { max-width: 960px; margin: 0 auto var(--space-8); padding: 0 var(--space-5); }
.landing-viewer-box { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; padding: 16px; border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); box-shadow: var(--shadow-card); }
.landing-viewer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.landing-viewer-label { color: var(--color-text-tertiary); font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
.landing-viewer textarea { width: 100%; min-height: 300px; padding: 12px; border: 1px solid var(--color-hairline-strong); border-radius: var(--radius-md); background: var(--color-input); color: var(--color-text); font: 12px/1.55 var(--font-mono); resize: vertical; box-sizing: border-box; }
.landing-viewer textarea:focus { outline: none; border-color: var(--color-accent); box-shadow: var(--shadow-glow); }
.landing-viewer iframe { width: 100%; height: 300px; border: 1px solid var(--color-hairline); border-radius: var(--radius-md); background: #fff; }
.landing-viewer-stage { display: flex; justify-content: center; overflow-x: auto; }
.landing-viewer-devices { display: flex; flex-wrap: wrap; gap: 4px; }
.landing-viewer-devices button { min-height: 25px; padding: 0 8px; border: 1px solid var(--color-hairline); border-radius: var(--radius-pill); background: var(--color-surface); color: var(--color-text-secondary); font: inherit; font-size: 10.5px; cursor: pointer; }
.landing-viewer-devices button.is-active { border-color: var(--color-accent-strong); color: var(--color-accent-strong); }
.landing-viewer-checks { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px; }
.landing-viewer-check { display: inline-flex; align-items: center; min-height: 23px; padding: 0 7px; border-radius: var(--radius-pill); background: var(--color-fill); color: var(--color-text-secondary); font-size: 10.5px; font-weight: 700; }
.landing-viewer-check.pass { background: rgba(79,107,82,.13); color: var(--color-accent-strong); }
.landing-viewer-check.fail { background: var(--error-bg); color: var(--color-danger); }
.landing-viewer-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.landing-viewer-actions .btn { min-height: 34px; font-size: 12px; cursor: pointer; }
.landing-viewer-status { min-height: 16px; margin: 8px 0 0; color: var(--color-accent-strong); font-size: 12px; }
@media (max-width: 720px) {
  .landing-viewer-box { grid-template-columns: 1fr; }
  .landing-viewer textarea, .landing-viewer iframe { min-height: 220px; height: 220px; }
}
@media (max-width: 640px) {
  .landing-hero {
    padding-top: 52px;
  }
}
`;

const LANDING_PAGES = {
  'html-viewer': {
    en: {
      title: 'HTML Online Viewer - Preview & Test HTML Instantly | Oh My Share',
      description: 'Free online HTML viewer and preview tool. Paste HTML code and see the result instantly.',
      keywords: 'html viewer, html preview, online html editor, html tester',
      h1: 'HTML Online Viewer',
      subtitle: 'Paste HTML code and see the rendered result instantly. Free, no signup.',
      content: `
      <h2>How to Use</h2>
      <ol>
        <li>Paste your HTML into the live viewer above</li>
        <li>Edit it and watch the preview update instantly</li>
        <li>Copy it to the <a href="/">homepage</a> when you are ready to publish a link</li>
      </ol>
      <h2>Features</h2>
      <ul>
        <li>Instant preview — no server-side processing delay</li>
        <li>Works with any HTML, CSS, and JavaScript</li>
        <li>Shareable links you can send to anyone</li>
        <li>No registration required</li>
        <li>Responsive desktop / tablet / phone preview and publishing checks for title, description, Open Graph, H1 and image alt text</li>
        <li>Free to use; signed-in uploads are badge-free and can claim a readable link</li>
      </ul>
      <p>Need to send the result to someone? <a href="/guides/how-to-share-html-file-online">How to share an HTML file online</a>.</p>
      <a href="/" class="btn landing-cta">Try It Free <span aria-hidden="true">→</span></a>
      `,
    },
    zh: {
      title: 'HTML 在线预览 - 在线查看器与测试工具 | Oh My Share',
      description: '免费 HTML 在线预览与查看工具：粘贴 HTML/CSS/JS 代码即时看到渲染结果，无需注册即可生成可分享链接，方便测试与发给他人。',
      keywords: 'HTML 查看器, HTML 预览, 在线 HTML 编辑器, HTML 测试工具',
      h1: 'HTML 在线预览与查看器',
      subtitle: '粘贴 HTML 代码，立即查看渲染效果。免费，无需注册。',
      content: `
      <h2>使用方法</h2>
      <ol>
        <li>把 HTML 粘贴到上方的实时预览框</li>
        <li>修改代码，右侧会即时更新渲染结果</li>
        <li>确认没问题后，到<a href="/?lang=zh">首页</a>生成可分享链接</li>
      </ol>
      <h2>功能特性</h2>
      <ul>
        <li>即时预览 — 无需等待服务端处理</li>
        <li>支持任意 HTML、CSS 与 JavaScript</li>
        <li>生成的链接可分享给任何人</li>
        <li>无需注册即可使用</li>
        <li>桌面 / 平板 / 手机响应式预览，并检查 title、description、Open Graph、H1 和图片 alt</li>
        <li>完全免费；登录后上传无角标，还可领取易读自定义链接</li>
      </ul>
      <p>需要把预览结果发给别人？看<a href="/guides/how-to-share-html-file-online?lang=zh">如何在线分享 HTML 文件</a>。</p>
      <a href="/?lang=zh" class="btn landing-cta">免费试用 <span aria-hidden="true">→</span></a>
      `,
    },
  },
  'code-share': {
    en: {
      title: 'Share Code Snippets Online - Free & No Signup | Oh My Share',
      description: 'Share code snippets online instantly. Free code sharing tool without registration.',
      keywords: 'share code, code snippet share, pastebin alternative, code sharing tool',
      h1: 'Share Code Snippets Online',
      subtitle: 'Share your code with anyone instantly. No account needed, completely free.',
      content: `
      <h2>Supported Languages</h2>
      <ul>
        <li>HTML, CSS, and JavaScript</li>
        <li>Python, Java, Go, Rust</li>
        <li>JSON, YAML, XML</li>
        <li>Markdown, SQL</li>
        <li>Any text format</li>
      </ul>
      <h2>Why Oh My Share?</h2>
      <ul>
        <li><strong>No signup</strong> — start sharing immediately</li>
        <li><strong>7-day links</strong> — free shares expire after 7 days by default</li>
        <li><strong>Edit capability</strong> — update your shared code anytime</li>
      </ul>
      <a href="/" class="btn landing-cta">Share Your Code <span aria-hidden="true">→</span></a>
      `,
    },
    zh: {
      title: '在线分享代码片段 - 免费免注册 | Oh My Share',
      description: '在线即时分享代码片段，支持 HTML、CSS、JS、Python、JSON 等语法高亮。免费、免注册，粘贴即得链接，还能设置密码与过期时间。',
      keywords: '代码分享, 代码片段分享, Pastebin 替代, 在线代码分享工具',
      h1: '在线分享代码片段',
      subtitle: '即刻把代码分享给任何人。无需账号，完全免费。',
      content: `
      <h2>支持的语言</h2>
      <ul>
        <li>HTML、CSS 与 JavaScript</li>
        <li>Python、Java、Go、Rust</li>
        <li>JSON、YAML、XML</li>
        <li>Markdown、SQL</li>
        <li>任意文本格式</li>
      </ul>
      <h2>为什么选择 Oh My Share？</h2>
      <ul>
        <li><strong>无需注册</strong> — 立即开始分享</li>
        <li><strong>7 天链接</strong> — 免费分享默认 7 天后失效</li>
        <li><strong>可随时编辑</strong> — 已分享的内容也能更新</li>
      </ul>
      <a href="/?lang=zh" class="btn landing-cta">分享代码 <span aria-hidden="true">→</span></a>
      `,
    },
  },
  'codepen-alternative': {
    en: {
      title: 'Best CodePen Alternatives in 2026 - Free HTML/CSS/JS Playground',
      description: 'Looking for a free CodePen alternative? Oh My Share offers instant HTML/CSS/JS sharing without signup.',
      keywords: 'codepen alternative, jsfiddle alternative, free codepen, html sandbox alternative',
      h1: 'CodePen Alternative',
      subtitle: 'Free, no signup, instant HTML/CSS/JS sharing. Try it now.',
      content: `
      <h2>Oh My Share vs CodePen</h2>
      <table>
        <tr><th>Feature</th><th>Oh My Share</th><th>CodePen</th></tr>
        <tr><td>Free tier</td><td>Unlimited</td><td>Limited</td></tr>
        <tr><td>No signup required</td><td>Yes</td><td>No</td></tr>
        <tr><td>Instant sharing</td><td>One click</td><td>Multiple steps</td></tr>
      </table>
      <h2>Perfect For</h2>
      <ul>
        <li>Quick HTML prototypes</li>
        <li>Sharing code in chat or Slack</li>
        <li>Private code reviews</li>
        <li>Temporary code hosting</li>
      </ul>
      <a href="/" class="btn landing-cta">Try Oh My Share Free <span aria-hidden="true">→</span></a>
      `,
    },
    zh: {
      title: '2026 年最佳 CodePen 替代方案 | Oh My Share',
      description: '寻找免费的 CodePen 替代品？Oh My Share 提供无需注册的即时 HTML/CSS/JS 分享。',
      keywords: 'CodePen 替代, JSFiddle 替代, 免费代码沙盒, 在线 HTML 演练场',
      h1: 'CodePen 替代方案',
      subtitle: '免费、免注册，即时分享 HTML/CSS/JS，立即体验。',
      content: `
      <h2>Oh My Share 与 CodePen 对比</h2>
      <table>
        <tr><th>功能</th><th>Oh My Share</th><th>CodePen</th></tr>
        <tr><td>免费使用</td><td>匿名可用</td><td>有限制</td></tr>
        <tr><td>无需注册</td><td>是</td><td>否</td></tr>
        <tr><td>即时分享</td><td>一键完成</td><td>多个步骤</td></tr>
      </table>
      <h2>适用场景</h2>
      <ul>
        <li>快速 HTML 原型</li>
        <li>在聊天或 Slack 中分享代码</li>
        <li>私密代码审查</li>
        <li>临时代码托管</li>
      </ul>
      <a href="/?lang=zh" class="btn landing-cta">免费体验 <span aria-hidden="true">→</span></a>
      `,
    },
  },
  'ai-html-publish': {
    en: {
      title: 'Publish AI-Generated HTML Instantly - Free Hosting for ChatGPT & Claude Output',
      description: 'Got HTML from ChatGPT, Claude, or Gemini? Paste it and get a shareable link in one second. Free, no signup.',
      keywords: 'publish ai html, chatgpt html share, claude generated html hosting, ai code share, share chatgpt output, gemini html link',
      h1: 'Publish AI-Generated HTML',
      subtitle: 'ChatGPT, Claude, and Gemini write the code — you get a live link in one second. Free, no signup required. Signed-in uploads are badge-free.',
      content: `
      <h2>From AI Chat to Live Link</h2>
      <p>AI assistants are great at writing HTML — landing pages, dashboards, animations, mini-games — but getting that code out of the chat window and into a link you can share is clunky. Oh My Share turns it into one paste:</p>
      <ol>
        <li>Ask your AI for HTML (ChatGPT, Claude, Gemini, or any model)</li>
        <li>Copy the code</li>
        <li>Paste it here and hit Share</li>
        <li>Send the link — it works in any browser, including mobile</li>
      </ol>
      <h2>Built for AI Workflows</h2>
      <ul>
        <li><strong>MCP server built in</strong> — AI assistants can publish directly via the Model Context Protocol, no copy-paste needed</li>
        <li><strong>Instant preview</strong> — what you paste is exactly what viewers see, sandboxed safely</li>
        <li><strong>Edit in place</strong> — keep iterating with your AI and update the same link</li>
        <li><strong>No account required</strong> — publish anonymously in seconds</li>
      </ul>
      <h2>What People Publish</h2>
      <ul>
        <li>Generated landing pages and portfolios</li>
        <li>Interactive data visualizations and dashboards</li>
        <li>CSS art, animations, and micro-demos</li>
        <li>Prototype tools before shipping them for real</li>
        <li>Sharing a working demo directly in chat, Slack, or a GitHub issue</li>
      </ul>
      <h2>Free Forever</h2>
      <p>Free publishing with 7-day links, badge-free signed-in uploads, no ads inside your content. Files are served with a sandboxed content-security policy so viewers are protected too.</p>
      <a href="/" class="btn landing-cta">Publish Your AI HTML <span aria-hidden="true">→</span></a>
      `,
    },
    zh: {
      title: '发布 AI 生成的 HTML - ChatGPT/Claude 代码一键变链接',
      description: 'AI 生成的 HTML 不用再复制来复制去？粘贴即得可分享链接，1 秒发布。免费、免注册，登录后上传无角标。',
      keywords: '发布 AI HTML, ChatGPT HTML 分享, Claude 生成网页托管, AI 代码分享, AI 网页一键发布',
      h1: '发布 AI 生成的 HTML',
      subtitle: 'ChatGPT、Claude、Gemini 写好代码，你只需一秒拿到可分享链接。免费、免注册；登录后上传无角标。',
      content: `
      <h2>从 AI 对话到可访问链接</h2>
      <p>AI 助手非常擅长写 HTML——落地页、仪表盘、动画、小游戏——但把代码从聊天窗口搬到能分享的链接往往很麻烦。Oh My Share 把它变成一次粘贴：</p>
      <ol>
        <li>向你的 AI 要一段 HTML（ChatGPT、Claude、Gemini 或任何模型）</li>
        <li>复制代码</li>
        <li>粘贴到这里，点击分享</li>
        <li>发送链接——任何浏览器都能打开，包括手机</li>
      </ol>
      <h2>为 AI 工作流而生</h2>
      <ul>
        <li><strong>内置 MCP 服务器</strong> — AI 助手可通过 Model Context Protocol 直接发布，无需复制粘贴</li>
        <li><strong>即时预览</strong> — 所见即所得，沙箱安全渲染</li>
        <li><strong>就地编辑</strong> — 和 AI 持续迭代，同一链接原地更新</li>
        <li><strong>无需注册</strong> — 匿名秒发</li>
      </ul>
      <h2>人们用它发布什么</h2>
      <ul>
        <li>AI 生成的落地页与作品集</li>
        <li>交互式数据可视化与仪表盘</li>
        <li>CSS 艺术、动画与小 Demo</li>
        <li>正式上线前的原型工具</li>
        <li>在聊天、Slack 或 GitHub Issue 里直接分享可运行 Demo</li>
      </ul>
      <h2>免费使用</h2>
      <p>免费发布、默认 7 天链接、登录上传无角标、内容里不塞广告。文件以沙箱 CSP 提供，同时保护访问者安全。</p>
      <a href="/?lang=zh" class="btn landing-cta">发布我的 AI HTML <span aria-hidden="true">→</span></a>
      `,
    },
  },
};

const LANDING_ALIASES = {
  'chatgpt-html-share': 'ai-html-publish',
};

// Every landing page links to the long-form guides that answer the adjacent
// question. These were orphans: the guides existed but nothing but the footer
// pointed at them, so search engines saw no internal signal.
const RELATED_GUIDES = {
  'html-viewer': ['how-to-share-html-file-online', 'share-ai-generated-html'],
  'code-share': ['how-to-share-html-file-online', 'share-html-reports-and-demos'],
  'codepen-alternative': ['how-to-share-html-file-online', 'share-ai-generated-html'],
  'ai-html-publish': ['share-ai-generated-html', 'share-claude-artifacts'],
  'chatgpt-html-share': ['share-ai-generated-html', 'how-to-share-html-file-online'],
};

const GUIDE_LABELS = {
  'how-to-share-html-file-online': {
    en: 'How to share an HTML file online',
    zh: '如何在线分享 HTML 文件',
  },
  'share-ai-generated-html': {
    en: 'Publish AI-generated HTML as a link',
    zh: 'AI 生成的 HTML 怎么发布成链接',
  },
  'share-claude-artifacts': {
    en: 'Share Claude artifacts with anyone',
    zh: 'Claude Artifact 怎么分享给别人',
  },
  'share-html-reports-and-demos': {
    en: 'Share reports, portfolios and demo pages',
    zh: '分享报告、作品集和演示页面',
  },
};

function relatedGuides(slug, lang) {
  const guides = RELATED_GUIDES[slug];
  if (!guides) return '';
  const suffix = lang === 'zh' ? '?lang=zh' : '';
  const heading = lang === 'zh' ? '相关教程' : 'Related guides';
  const items = guides
    .map(
      (name) =>
        `<a href="/guides/${name}${suffix}">${GUIDE_LABELS[name]?.[lang] || GUIDE_LABELS[name]?.en || name}</a>`
    )
    .join('');
  return `<section class="landing-related"><h2>${heading}</h2>${items}</section>`;
}

function htmlViewerDemo(lang) {
  const sample = `<!doctype html>
<html lang="en">
  <head>
    <title>Your HTML renders here</title>
    <meta name="description" content="A small page previewed and checked before publishing.">
    <meta property="og:title" content="Your HTML renders here">
    <meta property="og:description" content="A small page previewed and checked before publishing.">
  </head>
  <body style="font-family:system-ui;padding:24px">
    <h1>Your HTML renders here</h1>
    <p>Edit the source and the preview updates instantly. Nothing is uploaded.</p>
  </body>
</html>`;
  if (lang === 'zh') {
    return `<section class="landing-viewer" aria-label="HTML 在线预览">
  <div class="landing-viewer-box" data-html-viewer>
    <div>
      <div class="landing-viewer-head"><span class="landing-viewer-label">HTML 代码</span></div>
      <textarea data-hv-input spellcheck="false" aria-label="HTML 代码"><!doctype html>
<html lang="zh-CN">
  <head>
    <title>你的 HTML 会在这里渲染</title>
    <meta name="description" content="一个发布前预览和检查的小页面。">
    <meta property="og:title" content="你的 HTML 会在这里渲染">
    <meta property="og:description" content="一个发布前预览和检查的小页面。">
  </head>
  <body style="font-family:system-ui;padding:24px">
    <h1>你的 HTML 会在这里渲染</h1>
    <p>修改左侧代码，右侧立即更新。没有任何内容会上传。</p>
  </body>
</html></textarea>
    </div>
    <div>
      <div class="landing-viewer-head"><span class="landing-viewer-label">实时预览</span><div class="landing-viewer-devices" role="group" aria-label="预览宽度"><button type="button" class="is-active" data-hv-width="100%">桌面</button><button type="button" data-hv-width="768px">平板</button><button type="button" data-hv-width="390px">手机</button></div></div>
      <div class="landing-viewer-stage"><iframe data-hv-preview sandbox="allow-scripts allow-forms allow-modals allow-popups" title="HTML 预览"></iframe></div>
      <div class="landing-viewer-checks" data-hv-checks aria-live="polite"></div>
      <div class="landing-viewer-actions">
        <button type="button" class="btn" data-hv-copy>复制 HTML</button>
        <button type="button" class="btn" data-hv-reset>恢复示例</button>
        <a class="btn" href="/?lang=zh">去发布 →</a>
      </div>
      <p class="landing-viewer-status" data-hv-status role="status" aria-live="polite"></p>
    </div>
  </div>
</section>`;
  }
  return `<section class="landing-viewer" aria-label="HTML online preview">
  <div class="landing-viewer-box" data-html-viewer>
    <div>
      <div class="landing-viewer-head"><span class="landing-viewer-label">HTML source</span></div>
      <textarea data-hv-input spellcheck="false" aria-label="HTML source">${sample}</textarea>
    </div>
    <div>
      <div class="landing-viewer-head"><span class="landing-viewer-label">Live preview</span><div class="landing-viewer-devices" role="group" aria-label="Preview width"><button type="button" class="is-active" data-hv-width="100%">Desktop</button><button type="button" data-hv-width="768px">Tablet</button><button type="button" data-hv-width="390px">Phone</button></div></div>
      <div class="landing-viewer-stage"><iframe data-hv-preview sandbox="allow-scripts allow-forms allow-modals allow-popups" title="HTML preview"></iframe></div>
      <div class="landing-viewer-checks" data-hv-checks aria-live="polite"></div>
      <div class="landing-viewer-actions">
        <button type="button" class="btn" data-hv-copy>Copy HTML</button>
        <button type="button" class="btn" data-hv-reset>Reset sample</button>
        <a class="btn" href="/">Publish this →</a>
      </div>
      <p class="landing-viewer-status" data-hv-status role="status" aria-live="polite"></p>
    </div>
  </div>
</section>`;
}

const HTML_VIEWER_SCRIPT = String.raw`(() => {
  const root = document.querySelector('[data-html-viewer]');
  if (!root) return;
  const input = root.querySelector('[data-hv-input]');
  const preview = root.querySelector('[data-hv-preview]');
  const status = root.querySelector('[data-hv-status]');
  const checks = root.querySelector('[data-hv-checks]');
  const stage = root.querySelector('[data-hv-stage]');
  const initial = input.value;
  const zh = (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const label = (en, cn) => zh ? cn : en;
  function setWidth(button) {
    preview.style.width = button.getAttribute('data-hv-width');
    root.querySelectorAll('[data-hv-width]').forEach((b) => b.classList.toggle('is-active', b === button));
  }
  function renderChecks(html) {
    if (!checks) return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const title = (doc.querySelector('title')?.textContent || '').trim();
    const desc = (doc.querySelector('meta[name="description"]')?.getAttribute('content') || '').trim();
    const ogTitle = (doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim();
    const ogDesc = (doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || '').trim();
    const h1s = doc.querySelectorAll('h1').length;
    const images = Array.from(doc.querySelectorAll('img'));
    const missingAlt = images.filter((img) => !(img.getAttribute('alt') || '').trim()).length;
    const bytes = new Blob([html]).size;
    const results = [
      [title ? label('Title set', '标题已设置') : label('Missing <title>', '缺少 <title>'), Boolean(title)],
      [desc ? label('Description set', '描述已设置') : label('Missing description', '缺少 description'), Boolean(desc)],
      [ogTitle && ogDesc ? label('Open Graph set', 'Open Graph 已设置') : label('Open Graph incomplete', 'Open Graph 不完整'), Boolean(ogTitle && ogDesc)],
      [h1s === 1 ? label('One H1', '只有一个 H1') : label('H1 count: ' + h1s, 'H1 数量：' + h1s), h1s === 1],
      [missingAlt ? label(missingAlt + ' image(s) without alt', missingAlt + ' 张图片缺少 alt') : label('Images have alt', '图片都有 alt'), missingAlt === 0],
      [bytes <= 500 * 1024 ? label('Size OK', '体积正常') : label('Over 500 KB', '超过 500 KB'), bytes <= 500 * 1024],
    ];
    checks.textContent = '';
    for (const [text, pass] of results) {
      const pill = document.createElement('span');
      pill.className = 'landing-viewer-check ' + (pass ? 'pass' : 'fail');
      pill.textContent = (pass ? '✓ ' : '✕ ') + text;
      checks.appendChild(pill);
    }
  }
  function update() {
    preview.srcdoc = input.value;
    renderChecks(input.value);
    status.textContent = '';
  }
  root.querySelectorAll('[data-hv-width]').forEach((button) => button.addEventListener('click', () => setWidth(button)));
  input.addEventListener('input', update);
  root.querySelector('[data-hv-reset]').addEventListener('click', () => { input.value = initial; update(); });
  root.querySelector('[data-hv-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(input.value); status.textContent = label('HTML copied.', '已复制 HTML。'); }
    catch { status.textContent = label('Copy failed — select the source manually.', '复制失败，请手动选择代码。'); }
  });
  update();
})();`;


function renderLandingPage(slug, lang, viewer = null) {
  const page = LANDING_PAGES[slug][lang] || LANDING_PAGES[slug].en;
  const active = `/${slug}`;
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    lang,
    active,
    `<a class="lang-switch" id="langBtn" href="${active}?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>
      ${accountActionHtml(I18N[lang] || I18N.en, viewer)}`
  );
  const footer = renderFooter(lang);

  return renderDocument({
    lang,
    title: page.title,
    description: page.description,
    robots: 'index, follow',
    canonical: `${BASE_URL}${active}${lang === 'zh' ? '?lang=zh' : ''}`,
    headExtra: `<meta name="keywords" content="${page.keywords}">
<meta name="google-site-verification" content="DBQv1hLP8zAfNxe33rUZVVM4ilMDoNrcpvwtJmoB03c">
<link rel="alternate" hreflang="en" href="${BASE_URL}${active}">
<link rel="alternate" hreflang="zh" href="${BASE_URL}${active}?lang=zh">
<meta name="x-lang" content="${lang}">`,
    og: true,
    twitter: true,
    breadcrumbs: breadcrumbs(lang, [{ name: page.h1.replace(/<[^>]+>/g, ''), path: active }]),
    styles: [LANDING_CSS],
    nav,
    scripts: slug === 'html-viewer' ? [HTML_VIEWER_SCRIPT] : [],
    body: `<section class="landing-hero">
  <div class="landing-hero-inner">
    <h1>${page.h1}</h1>
    <p>${page.subtitle}</p>
  </div>
</section>
${slug === 'html-viewer' ? htmlViewerDemo(lang) : ''}
<main class="landing-content">${page.content}${relatedGuides(slug, lang)}</main>`,
    footer,
  });
}

export async function handleLandingPage(request, env, pathname, lang = 'en') {
  const rawSlug = pathname.slice(1);
  const slug = LANDING_ALIASES[rawSlug] || rawSlug;
  const entry = LANDING_PAGES[slug];
  if (!entry) return null;

  let viewer = null;
  try {
    viewer = await getCurrentUser(request, env);
  } catch {
    viewer = null;
  }
  const html = renderLandingPage(slug, lang, viewer);
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      Vary: 'Accept-Language, Cookie',
    },
  });
}
