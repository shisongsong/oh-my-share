const REPORT_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Weekly report</title>
<meta name="description" content="A clean weekly report with metrics, highlights and next steps.">
<style>
:root { color-scheme: light; --ink: #20201d; --muted: #6d6a62; --line: #ddd8cd; --paper: #f7f4ed; --accent: #9a4f2d; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.55; }
main { max-width: 880px; margin: 0 auto; padding: 56px 24px 72px; }
header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; padding-bottom: 28px; border-bottom: 1px solid var(--line); }
.eyebrow { margin: 0 0 8px; color: var(--accent); font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 0; font-family: Georgia, "Times New Roman", serif; font-size: clamp(34px, 6vw, 58px); line-height: 1; letter-spacing: -.035em; }
.period { color: var(--muted); font-size: 13px; white-space: nowrap; padding-top: 8px; }
.lead { max-width: 620px; margin: 24px 0 34px; color: var(--muted); font-size: 16px; }
.metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 34px; }
.metric { padding: 18px; border: 1px solid var(--line); border-radius: 14px; background: #fffdf8; }
.metric span { display: block; color: var(--muted); font-size: 12px; margin-bottom: 8px; }
.metric strong { font-family: Georgia, serif; font-size: 32px; font-weight: 600; }
.metric small { color: #4f6b52; font-size: 12px; margin-left: 5px; }
section { margin-top: 30px; }
h2 { font-size: 13px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin: 0 0 12px; }
.highlights { display: grid; gap: 10px; }
.highlight { display: flex; gap: 14px; padding: 16px 18px; border-left: 3px solid var(--accent); background: #fffdf8; }
.highlight b { min-width: 22px; color: var(--accent); }
.highlight p { margin: 0; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { padding: 11px 8px; text-align: left; border-bottom: 1px solid var(--line); }
th { color: var(--muted); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
td:last-child, th:last-child { text-align: right; }
.next { padding: 20px; border-radius: 14px; background: var(--ink); color: #f8f4ea; }
.next h2 { color: #c9c0b0; }
.next p { margin: 0; color: #ece5d8; }
@media (max-width: 620px) { .metrics { grid-template-columns: 1fr; } header { display: block; } .period { padding-top: 14px; } }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <p class="eyebrow">Team update</p>
      <h1>Weekly report</h1>
    </div>
    <div class="period">Week 42 · Oct 13–19</div>
  </header>
  <p class="lead">A short, readable summary of what moved this week, what we learned, and what happens next.</p>
  <div class="metrics">
    <div class="metric"><span>Active users</span><strong>12,480</strong><small>+8.2%</small></div>
    <div class="metric"><span>Published works</span><strong>386</strong><small>+21%</small></div>
    <div class="metric"><span>Median load</span><strong>1.4s</strong><small>−0.3s</small></div>
  </div>
  <section>
    <h2>What happened</h2>
    <div class="highlights">
      <div class="highlight"><b>01</b><p><strong>New publishing flow shipped.</strong> First-session completion improved from 41% to 56%.</p></div>
      <div class="highlight"><b>02</b><p><strong>Gallery discovery improved.</strong> Search-to-preview clicks rose 18% week over week.</p></div>
      <div class="highlight"><b>03</b><p><strong>Support volume dropped.</strong> Clearer expiry copy removed the most common confusion.</p></div>
    </div>
  </section>
  <section>
    <h2>By the numbers</h2>
    <table>
      <thead><tr><th>Channel</th><th>Visitors</th><th>Change</th></tr></thead>
      <tbody>
        <tr><td>Search</td><td>5,210</td><td>+12%</td></tr>
        <tr><td>Direct</td><td>3,904</td><td>+4%</td></tr>
        <tr><td>Shared links</td><td>2,118</td><td>+27%</td></tr>
        <tr><td>Community</td><td>1,248</td><td>+9%</td></tr>
      </tbody>
    </table>
  </section>
  <section class="next">
    <h2>Next week</h2>
    <p>Ship the workspace filters, run three creator interviews, and test a shorter onboarding path for first-time publishers.</p>
  </section>
</main>
</body>
</html>`;

const LAUNCH_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your product, launched</title>
<meta name="description" content="A simple, polished launch page for a new product or side project.">
<style>
:root { color-scheme: light; --ink: #151513; --muted: #66645d; --line: #ded9cf; --paper: #f4efe4; --card: #fffdf7; --accent: #a34d2c; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
nav { max-width: 1040px; margin: 0 auto; padding: 22px 24px; display: flex; justify-content: space-between; align-items: center; }
.brand { font-family: Georgia, serif; font-weight: 700; font-size: 20px; }
nav a { color: var(--muted); text-decoration: none; font-size: 13px; }
.hero { max-width: 920px; margin: 0 auto; padding: 80px 24px 64px; text-align: center; }
.badge { display: inline-block; padding: 6px 11px; border-radius: 999px; background: #e9e1d2; color: #6a4d35; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
h1 { max-width: 760px; margin: 22px auto 18px; font-family: Georgia, "Times New Roman", serif; font-size: clamp(44px, 8vw, 82px); line-height: .98; letter-spacing: -.045em; }
.lead { max-width: 570px; margin: 0 auto 28px; color: var(--muted); font-size: 17px; line-height: 1.65; }
.cta { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 20px; border-radius: 999px; background: var(--ink); color: #fffdf7; text-decoration: none; font-size: 14px; font-weight: 700; }
.cta.secondary { margin-left: 8px; background: transparent; color: var(--ink); border: 1px solid var(--line); }
.preview { max-width: 860px; margin: 26px auto 0; padding: 12px; border: 1px solid var(--line); border-radius: 20px; background: var(--card); box-shadow: 0 30px 60px -40px rgba(50,40,25,.5); }
.preview-inner { min-height: 310px; border-radius: 12px; background: linear-gradient(135deg, #f0d7bf, #dfe5d5 48%, #c7d7d8); display: grid; place-items: center; color: #5e5040; font-family: Georgia, serif; font-size: clamp(24px, 4vw, 38px); }
.features { max-width: 920px; margin: 0 auto; padding: 44px 24px 80px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.feature { padding: 20px; border-top: 1px solid var(--line); }
.feature b { display: block; margin-bottom: 7px; font-size: 14px; }
.feature p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
@media (max-width: 680px) { .features { grid-template-columns: 1fr; } .hero { padding-top: 54px; } .cta { width: 100%; } .cta.secondary { margin: 8px 0 0; } }
</style>
</head>
<body>
<nav><span class="brand">Your Product</span><a href="#features">Features</a></nav>
<main>
  <section class="hero">
    <span class="badge">Now in early access</span>
    <h1>Make something worth sharing.</h1>
    <p class="lead">A clear, friendly launch page for a new tool, side project or idea. Replace the copy, keep the structure.</p>
    <a class="cta" href="#">Try it free</a><a class="cta secondary" href="#features">See features</a>
    <div class="preview"><div class="preview-inner">Your product screenshot</div></div>
  </section>
  <section class="features" id="features">
    <div class="feature"><b>Fast by default</b><p>No setup, no friction. Get to the first useful moment quickly.</p></div>
    <div class="feature"><b>Built to share</b><p>Links work everywhere and look good on every screen.</p></div>
    <div class="feature"><b>Yours to shape</b><p>Start simple, then adapt the details as your product grows.</p></div>
  </section>
</main>
</body>
</html>`;

const RESUME_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your Name — Product designer</title>
<meta name="description" content="A concise one-page resume for a designer, engineer or independent creator.">
<style>
:root { color-scheme: light; --ink: #1e1d1a; --muted: #6e6a61; --line: #ddd7cb; --paper: #f8f5ee; --accent: #4f6b52; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.55; }
main { max-width: 920px; margin: 0 auto; padding: 58px 24px 72px; }
.top { display: grid; grid-template-columns: 1.3fr .7fr; gap: 34px; padding-bottom: 28px; border-bottom: 1px solid var(--line); }
h1 { margin: 0 0 8px; font-family: Georgia, serif; font-size: clamp(38px, 6vw, 62px); line-height: 1; letter-spacing: -.04em; }
.role { color: var(--accent); font-weight: 700; letter-spacing: .03em; }
.summary { max-width: 560px; color: var(--muted); margin: 20px 0 0; }
.contact { color: var(--muted); font-size: 13px; text-align: right; }
.contact p { margin: 5px 0; }
.columns { display: grid; grid-template-columns: 1.45fr .8fr; gap: 40px; margin-top: 32px; }
h2 { margin: 28px 0 12px; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
h2:first-child { margin-top: 0; }
.item { margin-bottom: 22px; }
.item-head { display: flex; justify-content: space-between; gap: 10px; }
.item-head b { font-size: 15px; }
.item-head span { color: var(--muted); font-size: 12px; white-space: nowrap; }
.item p { margin: 5px 0 0; color: var(--muted); font-size: 13.5px; }
ul { margin: 8px 0 0; padding-left: 18px; color: var(--muted); font-size: 13.5px; }
li { margin: 4px 0; }
.skill { display: flex; flex-wrap: wrap; gap: 6px; }
.skill span { padding: 4px 8px; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); font-size: 11.5px; }
@media (max-width: 680px) { .top, .columns { grid-template-columns: 1fr; gap: 24px; } .contact { text-align: left; } }
</style>
</head>
<body>
<main>
  <section class="top">
    <div>
      <h1>Your Name</h1>
      <div class="role">Product designer &amp; builder</div>
      <p class="summary">I design clear, useful products and ship the small details that make them feel considered.</p>
    </div>
    <div class="contact">
      <p>you@example.com</p><p>City, Country</p><p>your.site</p>
    </div>
  </section>
  <div class="columns">
    <div>
      <h2>Experience</h2>
      <div class="item"><div class="item-head"><b>Independent</b><span>2023–Now</span></div><p>Product design and front-end prototyping for small teams.</p><ul><li>Shipped a publishing workflow used by 2,000+ creators.</li><li>Turned research into three product bets with measurable outcomes.</li></ul></div>
      <div class="item"><div class="item-head"><b>Studio North</b><span>2020–2023</span></div><p>Senior product designer on collaboration tools.</p><ul><li>Led end-to-end redesign of the onboarding flow.</li><li>Built the design system foundation used across five products.</li></ul></div>
    </div>
    <aside>
      <h2>Skills</h2><div class="skill"><span>Product design</span><span>Prototyping</span><span>HTML/CSS</span><span>Research</span><span>Design systems</span></div>
      <h2>Education</h2><div class="item"><div class="item-head"><b>University</b><span>2016–2020</span></div><p>BFA, Interaction Design</p></div>
      <h2>Elsewhere</h2><div class="item"><p>GitHub · LinkedIn · Read.cv</p></div>
    </aside>
  </div>
</main>
</body>
</html>`;

export const TEMPLATES = {
  report: {
    title: { zh: '周报 / 数据摘要', en: 'Weekly report' },
    desc: {
      zh: '适合团队周报、项目复盘和指标摘要，包含关键数据、亮点和下一步。',
      en: 'For team updates, project retros and metric summaries, with highlights and next steps.',
    },
    tags: ['report', 'data', 'team'],
    html: REPORT_HTML,
  },
  launch: {
    title: { zh: '产品发布页', en: 'Product launch' },
    desc: {
      zh: '一页把新产品讲清楚：价值主张、产品预览、功能和行动按钮。',
      en: 'A one-page launch for a new product: promise, preview, features and calls to action.',
    },
    tags: ['landing', 'launch', 'product'],
    html: LAUNCH_HTML,
  },
  resume: {
    title: { zh: '个人简历', en: 'One-page resume' },
    desc: {
      zh: '干净、可打印的个人简历，适合设计师、工程师和独立创作者。',
      en: 'A clean, printable one-page resume for designers, engineers and independent creators.',
    },
    tags: ['resume', 'profile', 'personal'],
    html: RESUME_HTML,
  },
};

export function getTemplate(key) {
  return key && Object.prototype.hasOwnProperty.call(TEMPLATES, key) ? TEMPLATES[key] : null;
}
