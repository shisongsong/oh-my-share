const REPORT_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Operations review — Week 42</title>
<meta name="description" content="A Swiss-style operations review with a weekly signal, metrics, findings and next steps.">
<style>
:root { color-scheme: light; --paper: #f1f0ea; --ink: #0b0b0b; --red: #e33b09; --acid: #d8ff3e; --muted: #62625b; --line: rgba(11,11,11,.22); }
* { box-sizing: border-box; }
html { background: var(--paper); }
body { margin: 0; color: var(--ink); background: var(--paper); font-family: "Neue Haas Grotesk Text Pro", "Helvetica Neue", "Nimbus Sans L", sans-serif; -webkit-font-smoothing: antialiased; }
body::before { content: ""; position: fixed; inset: 0; pointer-events: none; opacity: .28; background-image: linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px); background-size: 72px 72px; mask-image: linear-gradient(to bottom, black, transparent 82%); }
.page { position: relative; max-width: 1120px; margin: 0 auto; padding: 26px 28px 64px; }
.topline { display: flex; justify-content: space-between; gap: 20px; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 12px; font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
.topline strong { color: var(--red); }
.topline span:last-child { color: var(--muted); }
.masthead { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 24px; border-top: 14px solid var(--ink); border-bottom: 2px solid var(--ink); padding: 18px 0 20px; margin-top: 14px; }
.kicker { margin: 0 0 14px; color: var(--red); font-family: "SFMono-Regular", Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
h1 { margin: 0; font-size: clamp(58px, 10.5vw, 126px); font-weight: 800; line-height: .78; letter-spacing: -.085em; text-transform: uppercase; }
h1 span { display: block; }
h1 .outline { color: transparent; -webkit-text-stroke: 2px var(--ink); }
.masthead-meta { align-self: end; border-left: 1px solid var(--line); padding-left: 18px; display: grid; gap: 18px; }
.meta-label { color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .14em; text-transform: uppercase; }
.meta-value { display: block; margin-top: 5px; font-size: 14px; font-weight: 700; }
.redline { height: 11px; background: var(--red); }
.summary { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 28px; padding: 26px 0 30px; border-bottom: 1px solid var(--line); }
.summary .meta-label { padding-top: 6px; }
.summary p { max-width: 790px; margin: 0; font-size: clamp(19px, 2.4vw, 27px); line-height: 1.25; letter-spacing: -.025em; }
.metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); background: var(--ink); color: var(--paper); }
.metric { min-height: 144px; padding: 18px 18px 16px; border-left: 1px solid #333; display: flex; flex-direction: column; justify-content: space-between; }
.metric:first-child { border-left: 0; }
.metric-label { color: #a6a69c; font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .12em; text-transform: uppercase; }
.metric-value { font-size: clamp(34px, 4.4vw, 54px); font-weight: 700; line-height: .9; letter-spacing: -.06em; }
.metric-delta { color: var(--acid); font-family: "SFMono-Regular", Consolas, monospace; font-size: 11px; }
.metric-delta.negative { color: #ff8b73; }
.content { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(280px, .75fr); gap: 42px; margin-top: 34px; }
.section-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; border-top: 2px solid var(--ink); padding-top: 9px; margin-bottom: 4px; }
.section-head h2 { margin: 0; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; }
.section-head span { color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .1em; }
.findings { display: grid; }
.finding { display: grid; grid-template-columns: 38px minmax(0, 1fr); gap: 12px; padding: 18px 0; border-bottom: 1px solid var(--line); }
.finding-num { color: var(--red); font-family: "SFMono-Regular", Consolas, monospace; font-size: 11px; }
.finding h3 { margin: 0 0 5px; font-size: 17px; line-height: 1.25; letter-spacing: -.015em; }
.finding p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.55; }
.side-note { border-top: 2px solid var(--ink); padding-top: 9px; }
.side-note h2 { margin: 0 0 14px; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; }
.side-note .big { margin: 0 0 16px; color: var(--red); font-size: clamp(48px, 6vw, 80px); font-weight: 700; line-height: .8; letter-spacing: -.08em; }
.side-note p { margin: 0 0 14px; color: var(--muted); font-size: 13px; line-height: 1.55; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td { padding: 11px 0; text-align: left; border-bottom: 1px solid var(--line); }
th { color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; }
td:last-child, th:last-child { text-align: right; font-family: "SFMono-Regular", Consolas, monospace; }
.next { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 28px; margin-top: 36px; background: var(--red); padding: 22px; }
.next h2 { margin: 0; color: var(--ink); font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
.next p { margin: 0; max-width: 760px; font-size: 18px; line-height: 1.35; letter-spacing: -.015em; }
@media (max-width: 760px) {
  .page { padding: 18px 16px 48px; }
  .masthead { grid-template-columns: 1fr; }
  .masthead-meta { grid-template-columns: repeat(2, 1fr); border-left: 0; border-top: 1px solid var(--line); padding: 14px 0 0; }
  .summary, .next { grid-template-columns: 1fr; gap: 12px; }
  .metrics { grid-template-columns: repeat(2, 1fr); }
  .metric:nth-child(3) { border-left: 0; }
  .content { grid-template-columns: 1fr; gap: 32px; }
}
@media print {
  body::before { display: none; }
  body { background: #fff; }
  .page { max-width: none; padding: 0; }
}
</style>
</head>
<body>
<div class="page">
  <div class="topline"><span><strong>OH / SIGNAL</strong> — Operations review</span><span>Internal · 19 Oct 2026</span></div>
  <header class="masthead">
    <div>
      <p class="kicker">Week 42 / Field report</p>
      <h1><span>Quiet</span><span class="outline">systems.</span></h1>
    </div>
    <div class="masthead-meta">
      <div><span class="meta-label">Prepared for</span><span class="meta-value">The product team</span></div>
      <div><span class="meta-label">Reading time</span><span class="meta-value">04 minutes</span></div>
      <div><span class="meta-label">Status</span><span class="meta-value">On track / watch</span></div>
    </div>
  </header>
  <div class="redline"></div>
  <section class="summary">
    <span class="meta-label">The signal</span>
    <p>Publishing is getting faster, but the first session is still where intent leaks. This week we cut the path, not the features.</p>
  </section>
  <section class="metrics" aria-label="Key metrics">
    <div class="metric"><span class="metric-label">Active users</span><strong class="metric-value">12,480</strong><span class="metric-delta">+8.2% WoW</span></div>
    <div class="metric"><span class="metric-label">Publish rate</span><strong class="metric-value">56%</strong><span class="metric-delta">+15 pts</span></div>
    <div class="metric"><span class="metric-label">Median load</span><strong class="metric-value">1.4s</strong><span class="metric-delta">−0.3s</span></div>
    <div class="metric"><span class="metric-label">Open incidents</span><strong class="metric-value">02</strong><span class="metric-delta negative">+1 this week</span></div>
  </section>
  <div class="content">
    <section>
      <div class="section-head"><h2>What moved</h2><span>01—03</span></div>
      <div class="findings">
        <article class="finding"><span class="finding-num">01</span><div><h3>First publish, simplified.</h3><p>Removing one optional field raised completion from 41% to 56%. The fastest path is now the default path.</p></div></article>
        <article class="finding"><span class="finding-num">02</span><div><h3>Discovery is warming up.</h3><p>Search-to-preview clicks rose 18% after works started surfacing in context, not just in a feed.</p></div></article>
        <article class="finding"><span class="finding-num">03</span><div><h3>Support is getting quieter.</h3><p>Expiry copy changes removed the most repeated question. Less explanation, more confidence.</p></div></article>
      </div>
    </section>
    <aside>
      <div class="side-note">
        <h2>Where attention went</h2>
        <p class="big">3.1×</p>
        <p>More preview opens per published work than last week.</p>
        <table>
          <thead><tr><th>Channel</th><th>Share</th></tr></thead>
          <tbody>
            <tr><td>Search</td><td>42%</td></tr>
            <tr><td>Direct</td><td>31%</td></tr>
            <tr><td>Shared</td><td>17%</td></tr>
            <tr><td>Community</td><td>10%</td></tr>
          </tbody>
        </table>
      </div>
    </aside>
  </div>
  <section class="next">
    <h2>Next / Week 43</h2>
    <p>Test a shorter first-session path, interview three creators, and keep the gallery signal above the noise.</p>
  </section>
</div>
</body>
</html>`;

const LAUNCH_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Signal — Make some noise</title>
<meta name="description" content="A high-contrast launch page for a product with a point of view.">
<style>
:root { color-scheme: dark; --black: #080808; --paper: #f3f1e9; --acid: #d6ff3f; --blue: #2847ff; --pink: #ff5ca8; --line: #2a2a2a; --muted: #a7a79e; }
* { box-sizing: border-box; }
html { background: var(--black); }
body { margin: 0; color: var(--paper); background: var(--black); font-family: "Avenir Next", "Futura", "Century Gothic", sans-serif; -webkit-font-smoothing: antialiased; overflow-x: hidden; }
body::before { content: ""; position: fixed; inset: 0; pointer-events: none; opacity: .38; background-image: radial-gradient(rgba(243,241,233,.3) .6px, transparent .6px); background-size: 7px 7px; mask-image: linear-gradient(to bottom, black, transparent 75%); }
a { color: inherit; }
.wrap { position: relative; max-width: 1240px; margin: 0 auto; padding: 0 26px 60px; }
.nav { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 22px 0; border-bottom: 1px solid var(--line); }
.logo { font-family: Impact, Haettenschweiler, "Franklin Gothic Condensed", sans-serif; font-size: 25px; letter-spacing: .04em; text-transform: uppercase; }
.logo span { color: var(--acid); }
.nav-links { display: flex; gap: 18px; font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.nav-links a { text-decoration: none; }
.nav-links a:hover { color: var(--acid); }
.hero { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 30px; align-items: end; padding: 60px 0 24px; }
.hero-copy { position: relative; }
.eyebrow { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 18px; color: var(--acid); font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
.eyebrow::before { content: ""; width: 22px; height: 1px; background: var(--acid); }
h1 { margin: 0; font-family: Impact, Haettenschweiler, "Franklin Gothic Condensed", sans-serif; font-size: clamp(78px, 15vw, 190px); font-weight: 400; line-height: .78; letter-spacing: -.015em; text-transform: uppercase; }
h1 .line { display: block; }
h1 .solid { color: var(--acid); }
h1 .ghost { color: transparent; -webkit-text-stroke: 2px var(--paper); }
.lead { max-width: 600px; margin: 26px 0 0; color: var(--muted); font-size: 16px; line-height: 1.6; }
.hero-side { padding-bottom: 8px; }
.stamp { width: 146px; height: 146px; margin-left: auto; border: 1px solid var(--acid); border-radius: 50%; display: grid; place-items: center; transform: rotate(10deg); color: var(--acid); font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; line-height: 1.5; letter-spacing: .1em; text-align: center; text-transform: uppercase; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 30px; }
.button { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 18px; border: 1px solid var(--acid); background: var(--acid); color: var(--black); text-decoration: none; font-family: "SFMono-Regular", Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.button.secondary { background: transparent; color: var(--paper); border-color: var(--line); }
.button:hover { background: var(--paper); border-color: var(--paper); color: var(--black); }
.ticker { overflow: hidden; border-top: 1px solid var(--acid); border-bottom: 1px solid var(--acid); background: var(--acid); color: var(--black); margin-top: 34px; }
.ticker-track { display: flex; width: max-content; animation: ticker 22s linear infinite; font-family: "SFMono-Regular", Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: .08em; line-height: 34px; text-transform: uppercase; white-space: nowrap; }
.ticker-track span { padding: 0 22px; }
.ticker-track span::after { content: "✳"; padding-left: 22px; }
@keyframes ticker { to { transform: translateX(-50%); } }
.stage { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(260px, .8fr); gap: 24px; align-items: start; padding: 46px 0 0; }
.terminal { border: 1px solid #3b3b3b; background: #101010; box-shadow: 12px 12px 0 var(--blue); transform: rotate(-1.2deg); }
.terminal-bar { display: flex; gap: 6px; align-items: center; padding: 10px 12px; border-bottom: 1px solid #2e2e2e; }
.terminal-dot { width: 8px; height: 8px; border-radius: 50%; background: #3d3d3d; }
.terminal-dot:first-child { background: var(--pink); }
.terminal-dot:nth-child(2) { background: var(--acid); }
.terminal-body { padding: 26px 22px 30px; font-family: "SFMono-Regular", Consolas, monospace; }
.terminal-body .prompt { color: var(--acid); font-size: 11px; }
.terminal-body .big-code { margin: 18px 0 24px; font-family: Impact, Haettenschweiler, "Franklin Gothic Condensed", sans-serif; font-size: clamp(54px, 8vw, 94px); line-height: .85; letter-spacing: .01em; text-transform: uppercase; }
.terminal-body .big-code em { display: block; color: var(--acid); font-style: normal; }
.terminal-lines { display: grid; gap: 7px; color: #777; font-size: 10px; }
.terminal-lines span::before { content: "—"; margin-right: 9px; color: var(--pink); }
.aside-note { border-top: 1px solid var(--line); padding-top: 14px; }
.aside-note h2 { margin: 0 0 14px; color: var(--acid); font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; }
.aside-note p { margin: 0 0 18px; color: var(--muted); font-size: 14px; line-height: 1.55; }
.big-index { color: var(--pink); font-family: Impact, Haettenschweiler, "Franklin Gothic Condensed", sans-serif; font-size: 84px; line-height: .8; letter-spacing: .02em; }
.feature-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; margin-top: 48px; border-top: 1px solid var(--line); }
.feature { min-height: 150px; padding: 18px 18px 18px 0; border-bottom: 1px solid var(--line); }
.feature + .feature { border-left: 1px solid var(--line); padding-left: 18px; }
.feature-num { color: var(--pink); font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; }
.feature h3 { margin: 28px 0 8px; font-family: Impact, Haettenschweiler, "Franklin Gothic Condensed", sans-serif; font-size: 29px; font-weight: 400; line-height: .95; text-transform: uppercase; }
.feature p { max-width: 250px; margin: 0; color: var(--muted); font-size: 13px; line-height: 1.5; }
@media (max-width: 760px) {
  .wrap { padding: 0 16px 44px; }
  .nav-links { display: none; }
  .hero, .stage, .feature-row { grid-template-columns: 1fr; }
  .hero { padding-top: 42px; }
  .stamp { margin: 12px 0 0; width: 110px; height: 110px; }
  .terminal { transform: none; box-shadow: 8px 8px 0 var(--blue); }
  .feature + .feature { border-left: 0; padding-left: 0; }
  .feature { padding-right: 0; }
}
@media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }
</style>
</head>
<body>
<div class="wrap">
  <nav class="nav">
    <span class="logo">SIG<span>NAL</span></span>
    <div class="nav-links"><a href="#drop">The drop</a><a href="#details">Details</a><a href="#contact">Contact</a></div>
  </nav>
  <main>
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">New release / 004</p>
        <h1><span class="line solid">Make</span><span class="line ghost">some</span><span class="line">noise.</span></h1>
        <p class="lead">A launch page for the thing you built when nobody asked. Loud enough to stop the scroll, clear enough to explain itself.</p>
        <div class="hero-actions"><a class="button" href="#drop">Enter the drop</a><a class="button secondary" href="#details">Read the details</a></div>
      </div>
      <div class="hero-side"><div class="stamp">New<br>drop<br>001</div></div>
    </section>
    <div class="ticker" aria-hidden="true"><div class="ticker-track"><span>Independent release</span><span>Built in public</span><span>No permission needed</span><span>Independent release</span><span>Built in public</span><span>No permission needed</span></div></div>
    <section class="stage" id="drop">
      <div class="terminal">
        <div class="terminal-bar"><i class="terminal-dot"></i><i class="terminal-dot"></i><i class="terminal-dot"></i></div>
        <div class="terminal-body">
          <div class="prompt">$ open signal_001</div>
          <div class="big-code">Ship it<em>before noon.</em></div>
          <div class="terminal-lines"><span>Status: live</span><span>Surface: web</span><span>Owner: you</span></div>
        </div>
      </div>
      <aside class="aside-note">
        <h2>A small manifesto</h2>
        <p>Less planning, more proof. Put the work in front of people while it still feels electric.</p>
        <div class="big-index">01</div>
      </aside>
    </section>
    <section class="feature-row" id="details">
      <article class="feature"><span class="feature-num">01 / 03</span><h3>Fast<br>to live.</h3><p>One link. No account maze. No build step between you and the first visitor.</p></article>
      <article class="feature"><span class="feature-num">02 / 03</span><h3>Made<br>to move.</h3><p>Every screen is a share surface. The work travels without losing its edge.</p></article>
      <article class="feature"><span class="feature-num">03 / 03</span><h3>Yours<br>to break.</h3><p>Change the copy, the colors, the rules. It is a starting point, not a cage.</p></article>
    </section>
  </main>
</div>
</body>
</html>`;

const RESUME_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your Name — Product designer</title>
<meta name="description" content="An editorial one-page resume with an architectural grid and a clear point of view.">
<style>
:root { color-scheme: light; --paper: #f5f5ef; --ink: #11110f; --blue: #1e3cff; --muted: #6a6a62; --line: #c9c9bf; }
* { box-sizing: border-box; }
html { background: #deded5; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: "Avenir Next", "Helvetica Neue", "Nimbus Sans L", sans-serif; -webkit-font-smoothing: antialiased; }
.page { position: relative; max-width: 1000px; margin: 24px auto; padding: 44px 48px 48px; overflow: hidden; box-shadow: 0 28px 70px -48px rgba(20,20,20,.65); }
.page::before { content: "CV"; position: absolute; right: -18px; top: 40px; color: rgba(17,17,15,.035); font-family: "Bodoni 72", Didot, "Times New Roman", serif; font-size: 390px; line-height: .7; letter-spacing: -.1em; pointer-events: none; }
.top { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 180px; gap: 30px; border-top: 2px solid var(--blue); padding-top: 16px; }
.kicker { margin: 0 0 22px; color: var(--blue); font-family: "SFMono-Regular", Consolas, monospace; font-size: 10px; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }
h1 { max-width: 720px; margin: 0; font-family: "Bodoni 72", Didot, "Times New Roman", serif; font-size: clamp(60px, 11vw, 122px); font-weight: 400; line-height: .78; letter-spacing: -.07em; }
h1 em { color: var(--blue); font-style: italic; }
.role { margin: 22px 0 0; font-size: 15px; letter-spacing: .04em; text-transform: uppercase; }
.index { border-left: 1px solid var(--line); padding-left: 16px; display: flex; flex-direction: column; justify-content: space-between; color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .12em; line-height: 1.8; text-transform: uppercase; }
.index strong { color: var(--ink); font-size: 11px; }
.vertical { writing-mode: vertical-rl; color: var(--blue); letter-spacing: .2em; align-self: flex-end; }
.intro { display: grid; grid-template-columns: 170px minmax(0, 1fr); gap: 28px; margin-top: 38px; padding: 18px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.label { color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .13em; line-height: 1.7; text-transform: uppercase; }
.intro p { max-width: 680px; margin: 0; font-size: clamp(18px, 2.3vw, 25px); line-height: 1.35; letter-spacing: -.02em; }
.intro p em { color: var(--blue); font-style: normal; }
.columns { display: grid; grid-template-columns: 170px minmax(0, 1fr) 210px; gap: 28px; margin-top: 30px; }
.section-label { padding-top: 2px; }
.section-label h2 { margin: 0 0 5px; color: var(--ink); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; }
.section-label span { color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; }
.experience { min-width: 0; }
.job { padding: 0 0 24px; margin-bottom: 24px; border-bottom: 1px solid var(--line); }
.job:last-child { border-bottom: 0; margin-bottom: 0; padding-bottom: 0; }
.job-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.job h3 { margin: 0; font-size: 19px; line-height: 1.15; letter-spacing: -.025em; }
.job time { color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; white-space: nowrap; }
.job .company { margin: 5px 0 9px; color: var(--blue); font-size: 12px; letter-spacing: .02em; }
.job p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
.side { border-left: 1px solid var(--line); padding-left: 18px; }
.side h2 { margin: 0 0 12px; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; }
.side h2:not(:first-child) { margin-top: 26px; }
.side ul { list-style: none; margin: 0; padding: 0; color: var(--muted); font-size: 12px; line-height: 1.7; }
.side li { display: flex; justify-content: space-between; gap: 8px; padding: 5px 0; border-bottom: 1px solid var(--line); }
.side li span:last-child { color: var(--blue); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; }
.footer { display: flex; justify-content: space-between; gap: 20px; margin-top: 38px; padding-top: 12px; border-top: 2px solid var(--ink); color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: 9px; letter-spacing: .08em; text-transform: uppercase; }
@media (max-width: 760px) {
  .page { margin: 0; padding: 28px 18px 34px; box-shadow: none; }
  .top { grid-template-columns: 1fr; }
  .index { border-left: 0; border-top: 1px solid var(--line); padding: 12px 0 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .vertical { writing-mode: horizontal-tb; align-self: auto; }
  .intro, .columns { grid-template-columns: 1fr; gap: 12px; }
  .side { border-left: 0; border-top: 1px solid var(--line); padding: 16px 0 0; }
  .footer { display: block; line-height: 1.8; }
}
@media print {
  html, body { background: #fff; }
  .page { margin: 0; max-width: none; box-shadow: none; }
}
</style>
</head>
<body>
<main class="page">
  <header class="top">
    <div>
      <p class="kicker">Curriculum vitae / 2026</p>
      <h1>Your<br><em>Name.</em></h1>
      <p class="role">Product designer &amp; builder</p>
    </div>
    <div class="index">
      <div><strong>Contact</strong><br>you@example.com<br>City, Country<br>your.site</div>
      <div class="vertical">Open to good problems · 01</div>
    </div>
  </header>
  <section class="intro">
    <div class="label">Profile<br>01—03</div>
    <p>I design clear, useful products and ship the <em>small details</em> that make them feel considered.</p>
  </section>
  <div class="columns">
    <div class="section-label"><h2>Experience</h2><span>02 / 03</span></div>
    <section class="experience">
      <article class="job">
        <div class="job-head"><h3>Independent practice</h3><time>2023—Now</time></div>
        <div class="company">Product design / front-end prototyping</div>
        <p>Partnering with small teams on publishing workflows, design systems and the first version of new ideas.</p>
      </article>
      <article class="job">
        <div class="job-head"><h3>Studio North</h3><time>2020—2023</time></div>
        <div class="company">Senior product designer</div>
        <p>Led the onboarding redesign and built the design-system foundation used across five products.</p>
      </article>
    </section>
    <aside class="side">
      <h2>Skills</h2>
      <ul>
        <li><span>Product design</span><span>01</span></li>
        <li><span>Prototyping</span><span>02</span></li>
        <li><span>HTML / CSS</span><span>03</span></li>
        <li><span>Research</span><span>04</span></li>
        <li><span>Design systems</span><span>05</span></li>
      </ul>
      <h2>Education</h2>
      <ul><li><span>BFA, Interaction Design</span><span>20</span></li></ul>
    </aside>
  </div>
  <footer class="footer"><span>Available for selected projects</span><span>References on request</span></footer>
</main>
</body>
</html>`;

export const TEMPLATES = {
  report: {
    title: { zh: '运营周报 / Signal', en: 'Operations review / Signal' },
    style: { zh: '瑞士数据版式', en: 'Swiss data sheet' },
    desc: {
      zh: '黑白红、超大标题和密集数据带。适合需要“像一份正式内部报告”的周报、复盘和指标摘要。',
      en: 'Black, white and red, oversized type and a dense data band. For weekly reports and reviews that should read like a real internal document.',
    },
    tags: ['report', 'data', 'team'],
    html: REPORT_HTML,
  },
  launch: {
    title: { zh: '产品发布 / Signal', en: 'Product launch / Signal' },
    style: { zh: '锐利海报 / 酸绿黑底', en: 'Rave poster / acid dark' },
    desc: {
      zh: '黑色底、酸性绿、粗体压缩字和不规则构图。适合独立产品、活动页面和需要强记忆点的发布。',
      en: 'Black, acid green, compressed display type and a deliberately off-grid layout. For indie launches and pages that need to be remembered.',
    },
    tags: ['landing', 'launch', 'poster'],
    html: LAUNCH_HTML,
  },
  resume: {
    title: { zh: '个人简历 / Index', en: 'Resume / Index' },
    style: { zh: '建筑感编辑排版', en: 'Architectural editorial' },
    desc: {
      zh: '冷白纸、钴蓝细线和超大衬线姓名，像一本作品集索引。适合设计师、工程师和独立创作者。',
      en: 'Cool paper, cobalt rules and an oversized serif name. A resume that reads like an index page from a portfolio.',
    },
    tags: ['resume', 'profile', 'editorial'],
    html: RESUME_HTML,
  },
};

export function getTemplate(key) {
  return key && Object.prototype.hasOwnProperty.call(TEMPLATES, key) ? TEMPLATES[key] : null;
}
