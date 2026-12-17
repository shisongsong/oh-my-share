import { I18N, resolveLang } from '../i18n.js';
import { getCurrentUser } from '../auth.js';
import { renderDocument } from '../ui/render-document.js';
import { renderNav, accountActionHtml } from '../ui/theme.js';
import { notFoundPage } from './seo.js';
import { TOOLS_CLIENT_SCRIPT } from '../ui/tools-client-built.js';
import { TOOLS, TOOLS_ZH, TOOL_LIST, INDEX_COPY } from './tools-content.js';

const BASE_URL = 'https://openanthropic.com';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TOOLS_CSS = `
.tools-main { max-width: 1180px; margin: 0 auto; padding: clamp(34px, 5vw, 56px) var(--space-5) var(--space-16); }
.tools-hero { max-width: 800px; margin-bottom: 28px; }
.tools-kicker { color: var(--color-terracotta); font-size: 11.5px; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; margin: 0 0 10px; }
.tools-title { font-family: var(--font-display); font-size: clamp(32px, 5vw, 48px); line-height: 1.05; letter-spacing: -.03em; margin: 0 0 14px; }
.tools-lead { color: var(--color-text-secondary); font-size: 15.5px; line-height: 1.7; margin: 0; }
.tools-trust { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.tools-trust span { display: inline-flex; align-items: center; gap: 6px; min-height: 27px; padding: 0 10px; border: 1px solid var(--color-hairline); border-radius: var(--radius-pill); background: var(--color-surface); color: var(--color-text-secondary); font-size: 11.5px; font-weight: 700; }
.tools-trust span::before { content: '●'; color: var(--color-accent); font-size: 7px; }
.tools-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.tool-card { display: flex; flex-direction: column; min-width: 0; padding: 24px; border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface); box-shadow: var(--shadow-card); text-decoration: none; color: inherit; transition: transform var(--duration-fast) ease, box-shadow var(--duration-fast) ease, border-color var(--duration-fast) ease; }
.tool-card:hover { transform: translateY(-2px); border-color: var(--color-hairline-strong); box-shadow: var(--shadow-card-hover); }
.tool-card:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }
.tool-card-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
.tool-card-kicker { color: var(--color-terracotta); font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .09em; text-transform: uppercase; }
.tool-card-index { color: var(--color-text-tertiary); font-family: var(--font-mono); font-size: 11px; }
.tool-card h2 { font-family: var(--font-display); font-size: 25px; line-height: 1.15; margin: 0 0 8px; }
.tool-card > p { color: var(--color-text-secondary); font-size: 13.5px; line-height: 1.65; margin: 0 0 14px; }
.tool-card-features { list-style: none; margin: 0 0 18px; padding: 0; display: grid; gap: 6px; flex: 1; align-content: start; }
.tool-card-features li { display: flex; gap: 8px; align-items: flex-start; color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.5; }
.tool-card-check { flex: 0 0 auto; width: 16px; height: 16px; margin-top: 1px; border-radius: 50%; background: var(--success-bg); color: var(--color-accent-strong); font: 800 10px/16px var(--font-sans); text-align: center; }
.tool-card-cta { color: var(--color-link); font-size: 13px; font-weight: 700; }
.tools-note { margin-top: 20px; color: var(--color-text-tertiary); font-size: 12.5px; line-height: 1.6; }
.tools-content { max-width: 760px; }
.tools-content h2 { font-family: var(--font-display); font-size: clamp(23px, 3.5vw, 30px); line-height: 1.18; margin: var(--space-8) 0 var(--space-3); }
.tools-content p, .tools-content li { color: var(--color-text-secondary); font-size: 15px; line-height: 1.75; }
.tools-content ul, .tools-content ol { padding-left: 22px; margin: 10px 0; }
.tools-content li { margin: 4px 0; }
.tools-content code { font-family: var(--font-mono); font-size: .88em; padding: 2px 5px; border-radius: 5px; background: var(--color-fill); color: var(--color-text); }
.tools-content details { padding: 14px 0; border-top: 1px solid var(--color-hairline); }
.tools-content summary { cursor: pointer; color: var(--color-text); font-size: 14px; font-weight: 700; }
.tools-content details p { margin: 8px 0 0; }
.tool-cta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; margin-top: var(--space-8); padding: var(--space-5); border: 1px solid var(--color-hairline); border-radius: var(--radius-card); background: var(--color-surface-2); }
.tool-cta strong { display: block; font-family: var(--font-display); font-size: 21px; margin-bottom: 4px; }
.tool-cta p { margin: 0; font-size: 13px; color: var(--color-text-secondary); }
.tool-cta-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.tool-related { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: var(--space-6); padding-top: var(--space-4); border-top: 1px solid var(--color-hairline); }
.tool-related a { color: var(--color-link); font-size: 13px; font-weight: 700; text-decoration: none; }
.tool-related a:hover { text-decoration: underline; }

.tw-workbench { --tw-bg: #191612; --tw-panel: #1f1b16; --tw-panel-2: #27221b; --tw-code: #12110e; --tw-ink: #f4efe4; --tw-soft: #d8d0c1; --tw-muted: #a89f90; --tw-dim: #7f776b; --tw-border: rgba(243,236,223,.12); --tw-border-strong: rgba(243,236,223,.2); --tw-accent: #d18a64; --tw-sage: #9cba96; --tw-amber: #d5ad6a; --tw-danger: #f08b76; display: block; margin: 26px 0 30px; border-radius: 20px; border: 1px solid rgba(28,26,23,.32); background: var(--tw-bg); color: var(--tw-ink); box-shadow: 0 28px 60px -36px rgba(28,26,23,.65), 0 1px 0 rgba(255,255,255,.04) inset; overflow: hidden; position: relative; font-family: var(--font-sans); }
.tw-workbench *, .tw-workbench *::before, .tw-workbench *::after { box-sizing: border-box; }
.tw-workbench.is-dragging { box-shadow: 0 0 0 3px rgba(209,138,100,.45), 0 28px 60px -36px rgba(28,26,23,.65); }
.tw-bar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding: 13px 18px; background: #211d17; border-bottom: 1px solid var(--tw-border); }
.tw-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.tw-brand-mark { width: 34px; height: 34px; flex: 0 0 34px; display: flex; align-items: center; justify-content: center; border-radius: 10px; background: rgba(209,138,100,.16); border: 1px solid rgba(209,138,100,.38); color: #f0b18e; font: 700 15px var(--font-mono); }
.tw-brand > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.tw-brand strong { font-family: var(--font-display); font-size: 17px; line-height: 1.15; letter-spacing: -.01em; color: var(--tw-ink); }
.tw-brand span { font-size: 11px; color: var(--tw-muted); letter-spacing: .02em; }
.tw-bar-actions { display: flex; align-items: center; gap: 7px; flex-wrap: nowrap; }
.tw-bar-actions .tw-select { max-width: 190px; }
.tw-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 0 12px; border: 1px solid var(--tw-border); border-radius: 9px; background: var(--tw-panel-2); color: var(--tw-ink); font: 600 12.5px/1 var(--font-sans); cursor: pointer; white-space: nowrap; transition: background var(--duration-fast) ease, border-color var(--duration-fast) ease, color var(--duration-fast) ease; }
.tw-btn:hover { background: #312a21; border-color: var(--tw-border-strong); }
.tw-btn:focus-visible, .tw-mini-btn:focus-visible, .tw-seg-btn:focus-visible, .tw-flag:focus-visible, .tw-tree-copy:focus-visible, .tw-ref-btn:focus-visible, .tw-drop:focus-visible { outline: 2px solid var(--tw-accent); outline-offset: 2px; }
.tw-btn:disabled { opacity: .45; cursor: not-allowed; }
.tw-btn-primary { background: var(--tw-accent); border-color: transparent; color: #24140c; }
.tw-btn-primary:hover { background: #e2a17e; border-color: transparent; }
.tw-btn-ghost { background: transparent; border-color: transparent; color: var(--tw-muted); }
.tw-btn-ghost:hover { background: rgba(243,236,223,.07); border-color: var(--tw-border); color: var(--tw-ink); }
.tw-btn kbd { font: 700 10px/1 var(--font-mono); padding: 2px 4px; border-radius: 4px; background: rgba(0,0,0,.14); color: inherit; opacity: .8; }
.tw-mini-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 28px; padding: 0 9px; border: 1px solid var(--tw-border); border-radius: 7px; background: transparent; color: var(--tw-soft); font: 600 11.5px/1 var(--font-sans); cursor: pointer; white-space: nowrap; }
.tw-mini-btn:hover { background: rgba(243,236,223,.08); color: var(--tw-ink); }
.tw-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 9px 14px; padding: 10px 18px; background: #1b1814; border-bottom: 1px solid var(--tw-border); }
.tw-seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border: 1px solid var(--tw-border); border-radius: 9px; background: #14120f; }
.tw-seg-btn { min-height: 28px; padding: 0 10px; border: 0; border-radius: 6px; background: transparent; color: var(--tw-muted); font: 600 12px/1 var(--font-sans); cursor: pointer; white-space: nowrap; }
.tw-seg-btn:hover { color: var(--tw-soft); }
.tw-seg-btn.is-active { background: var(--tw-panel-2); color: var(--tw-ink); box-shadow: 0 1px 0 rgba(255,255,255,.06) inset; }
.tw-opt { display: inline-flex; align-items: center; gap: 7px; color: var(--tw-muted); font-size: 12px; font-weight: 600; white-space: nowrap; }
.tw-opt:has(input:disabled) { opacity: .45; }
.tw-select { min-height: 32px; padding: 0 26px 0 9px; border: 1px solid var(--tw-border); border-radius: 8px; background: #14120f; color: var(--tw-ink); font: 600 12px var(--font-sans); }
.tw-select:focus-visible, .tw-input-sm:focus-visible, .tw-re-pattern:focus-visible, .tw-jwt-textarea:focus-visible, .tw-key-input:focus-visible, .tw-b64-area:focus-visible { outline: none; border-color: var(--tw-accent); box-shadow: 0 0 0 2px rgba(209,138,100,.18); }
.tw-check { cursor: pointer; }
.tw-check input { width: 14px; height: 14px; accent-color: var(--tw-accent); }
.tw-spacer { flex: 1; }
.tw-alert { display: flex; align-items: center; gap: 10px; padding: 10px 18px; background: rgba(240,139,118,.11); border-bottom: 1px solid rgba(240,139,118,.28); color: #ffd3c7; font-size: 12.5px; line-height: 1.5; }
.tw-alert-icon { width: 18px; height: 18px; flex: 0 0 18px; border-radius: 50%; background: var(--tw-danger); color: #20110d; text-align: center; font: 800 12px/18px var(--font-sans); }
.tw-alert-action { margin-left: auto; flex: 0 0 auto; min-height: 26px; padding: 0 9px; border: 1px solid rgba(240,139,118,.4); border-radius: 7px; background: rgba(240,139,118,.12); color: #ffd3c7; font: 700 11px var(--font-sans); cursor: pointer; }
.tw-alert-action:hover { background: rgba(240,139,118,.22); }
.tw-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1px; background: var(--tw-border); }
.tw-pane { display: flex; flex-direction: column; min-width: 0; background: var(--tw-panel); }
.tw-pane-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-height: 42px; padding: 7px 12px 7px 14px; border-bottom: 1px solid var(--tw-border); }
.tw-pane-title { color: var(--tw-muted); font-size: 10.5px; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; }
.tw-pane-meta { margin-left: 2px; color: var(--tw-muted); font: 500 10.5px var(--font-mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 210px; }
.tw-code { position: relative; display: grid; grid-template-columns: 46px minmax(0, 1fr); height: clamp(320px, 44vh, 480px); overflow: hidden; background: var(--tw-code); font: 13px/1.65 var(--font-mono); }
.tw-gutter { overflow: hidden; padding: 14px 9px 14px 0; border-right: 1px solid rgba(243,236,223,.06); background: var(--tw-code); color: #5f584d; text-align: right; user-select: none; }
.tw-gutter-inner { display: flex; flex-direction: column; will-change: transform; }
.tw-gutter-inner span { display: block; height: 21.45px; line-height: 21.45px; font-size: 11.5px; }
.tw-gutter-inner span.is-error-line { color: var(--tw-danger); font-weight: 800; }
.tw-code-main { position: relative; min-width: 0; overflow: hidden; }
pre.tw-highlight, textarea.tw-input { margin: 0; padding: 14px 16px; border: 0; font: inherit; line-height: inherit; tab-size: 2; white-space: pre; overflow-wrap: normal; word-break: normal; }
pre.tw-highlight { position: absolute; inset: 0; overflow: hidden; background: transparent; color: #e9e1d3; pointer-events: none; }
pre.tw-highlight code { display: block; min-width: max-content; font: inherit; }
textarea.tw-input { position: absolute; inset: 0; width: 100%; height: 100%; resize: none; overflow: auto; outline: none; background: transparent; color: transparent; caret-color: var(--tw-ink); -webkit-text-fill-color: transparent; }
textarea.tw-input::selection { background: rgba(209,138,100,.32); color: transparent; -webkit-text-fill-color: transparent; }
textarea.tw-input::placeholder { color: var(--tw-muted); -webkit-text-fill-color: var(--tw-muted); opacity: .7; }
pre.tw-output { overflow: auto; pointer-events: auto; }
.tok-key { color: #e7a882; }
.tok-string { color: #b7d1a8; }
.tok-number { color: #e3c17d; }
.tok-bool { color: #9fc4dd; }
.tok-null { color: #b7a999; }
.tok-punct { color: #a89f90; }
.tw-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 20px; text-align: center; color: var(--tw-muted); font: 500 12.5px/1.6 var(--font-sans); pointer-events: none; }
.tw-empty-inline { position: static; padding: 24px 14px; }
.tw-tree-wrap { position: relative; display: flex; flex-direction: column; height: clamp(320px, 44vh, 480px); overflow: hidden; background: #15130f; }
.tw-tree-tools { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--tw-border); background: var(--tw-panel); }
.tw-input-sm { min-width: 0; flex: 1; min-height: 32px; padding: 0 10px; border: 1px solid var(--tw-border); border-radius: 8px; background: var(--tw-code); color: var(--tw-ink); font: 500 12px var(--font-sans); }
.tw-tree { flex: 1; overflow: auto; padding: 10px 12px 20px; font: 12px/1.7 var(--font-mono); }
.tw-tree-node > summary { display: flex; align-items: center; gap: 7px; padding: 1px 0; list-style: none; cursor: pointer; color: var(--tw-ink); border-radius: 4px; }
.tw-tree-node > summary::-webkit-details-marker { display: none; }
.tw-tree-node > summary::before { content: '▸'; width: 10px; flex: 0 0 10px; color: var(--tw-muted); font-size: 10px; transition: transform .15s ease; }
.tw-tree-node[open] > summary::before { transform: rotate(90deg); }
.tw-tree-node > summary:hover .tw-tree-key { text-decoration: underline; }
.tw-tree-children { margin-left: 9px; padding-left: 12px; border-left: 1px solid rgba(243,236,223,.09); }
.tw-tree-row { display: flex; align-items: baseline; gap: 6px; padding: 1px 0 1px 18px; white-space: nowrap; }
.tw-tree-key { color: #e7a882; }
.tw-tree-bracket { color: var(--tw-muted); }
.tw-tree-val { overflow: hidden; text-overflow: ellipsis; }
.tw-tree-type { color: var(--tw-dim); font: 500 10px var(--font-sans); }
.tw-tree-copy { margin-left: auto; padding: 0 3px; border: 0; border-radius: 4px; background: transparent; color: var(--tw-muted); font-size: 11px; cursor: pointer; opacity: .45; }
.tw-tree-row:hover .tw-tree-copy, .tw-tree-copy:focus-visible { opacity: 1; }
.tw-tree-copy:hover { color: var(--tw-ink); background: rgba(243,236,223,.08); }
.tw-tree-no-match { padding: 22px 6px; color: var(--tw-muted); font-family: var(--font-sans); text-align: center; }
.tw-statusbar { display: flex; align-items: center; flex-wrap: wrap; gap: 7px 16px; padding: 9px 16px; background: #191612; border-top: 1px solid var(--tw-border); color: var(--tw-muted); font-size: 11.5px; }
.tw-status { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.tw-dot { width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; background: var(--tw-dim); }
.tw-status.is-ok .tw-dot { background: var(--tw-sage); box-shadow: 0 0 0 3px rgba(156,186,150,.12); }
.tw-status.is-error { color: #ffc1b1; }
.tw-status.is-error .tw-dot { background: var(--tw-danger); box-shadow: 0 0 0 3px rgba(240,139,118,.14); }
.tw-stats { color: var(--tw-muted); font: 500 10.5px var(--font-mono); }
.tw-local { margin-left: auto; display: inline-flex; align-items: center; gap: 5px; color: var(--tw-sage); font-size: 10px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
.tw-local::before { content: '●'; font-size: 7px; }
.tw-note { color: var(--tw-muted); font-size: 11px; line-height: 1.5; margin: 8px 0 0; }

.tw-re-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 12px; padding: 11px 18px; background: var(--tw-panel); border-bottom: 1px solid var(--tw-border); }
.tw-re-pattern-wrap { flex: 1 1 360px; display: flex; align-items: center; gap: 7px; min-height: 42px; padding: 0 12px; border: 1px solid var(--tw-border); border-radius: 10px; background: var(--tw-code); }
.tw-re-pattern-wrap:focus-within { border-color: var(--tw-accent); box-shadow: 0 0 0 2px rgba(209,138,100,.18); }
.tw-re-slash { color: var(--tw-accent); font: 700 16px var(--font-mono); }
.tw-re-pattern { flex: 1; min-width: 0; padding: 8px 0; border: 0; outline: none; background: transparent; color: var(--tw-ink); font: 13px/1.4 var(--font-mono); }
.tw-flags { display: flex; flex-wrap: wrap; gap: 5px; }
.tw-flag { width: 31px; height: 31px; border: 1px solid var(--tw-border); border-radius: 7px; background: #14120f; color: var(--tw-muted); font: 700 12px var(--font-mono); cursor: pointer; }
.tw-flag:hover { color: var(--tw-soft); }
.tw-flag.is-on { background: rgba(209,138,100,.16); border-color: rgba(209,138,100,.58); color: #f0b18e; }
.tw-re-editor { position: relative; height: clamp(330px, 46vh, 500px); overflow: hidden; background: var(--tw-code); }
.tw-re-backdrop, .tw-re-textarea { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 14px 16px; border: 0; font: 13px/1.75 var(--font-mono); tab-size: 2; white-space: pre-wrap; overflow-wrap: break-word; word-break: break-word; }
.tw-re-backdrop { overflow: hidden; color: #e9e1d3; pointer-events: none; }
.tw-re-backdrop code { font: inherit; }
.tw-re-textarea { resize: none; overflow: auto; outline: none; background: transparent; color: transparent; caret-color: var(--tw-ink); -webkit-text-fill-color: transparent; }
.tw-re-textarea::selection { background: rgba(209,138,100,.32); color: transparent; -webkit-text-fill-color: transparent; }
.tw-re-textarea::placeholder { color: var(--tw-muted); -webkit-text-fill-color: var(--tw-muted); opacity: .65; }
.re-hl { padding: 0; color: inherit; border-radius: 3px; }
.re-hl-0 { background: rgba(209,138,100,.25); box-shadow: inset 0 -2px 0 rgba(209,138,100,.78); }
.re-hl-1 { background: rgba(156,186,150,.22); box-shadow: inset 0 -2px 0 rgba(156,186,150,.72); }
.re-hl-2 { background: rgba(213,173,106,.22); box-shadow: inset 0 -2px 0 rgba(213,173,106,.72); }
.re-hl-3 { background: rgba(159,196,221,.2); box-shadow: inset 0 -2px 0 rgba(159,196,221,.72); }
.re-hl-zero::after { content: ''; display: inline-block; width: 2px; height: 1.15em; vertical-align: -.2em; background: var(--tw-accent); }
.tw-pane-re-result > [data-re-panel] { height: clamp(330px, 46vh, 500px); overflow: auto; padding: 12px 14px; position: relative; }
.tw-re-summary { color: var(--tw-muted); font: 600 10.5px var(--font-sans); letter-spacing: .05em; text-transform: uppercase; margin-bottom: 7px; }
.tw-match { display: flex; gap: 10px; padding: 10px 0; border-bottom: 1px solid rgba(243,236,223,.07); }
.tw-match:last-child { border-bottom: 0; }
.tw-match-index { flex: 0 0 25px; height: 24px; border: 0; border-radius: 6px; color: #f4efe4; font: 700 11px var(--font-mono); cursor: pointer; box-shadow: none !important; }
.tw-match-index.re-hl-0 { background: rgba(209,138,100,.28); }
.tw-match-index.re-hl-1 { background: rgba(156,186,150,.26); }
.tw-match-index.re-hl-2 { background: rgba(213,173,106,.26); }
.tw-match-index.re-hl-3 { background: rgba(159,196,221,.26); }
.tw-match-body { flex: 1; min-width: 0; }
.tw-match-main { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px 10px; }
.tw-match-value { color: #f3ecdf; font: 600 12.5px/1.5 var(--font-mono); white-space: pre-wrap; word-break: break-all; }
.tw-match-value.is-empty { color: var(--tw-muted); font-style: italic; font-weight: 500; }
.tw-match-pos { margin-left: auto; color: var(--tw-muted); font: 500 10.5px var(--font-mono); }
.tw-groups { display: flex; flex-wrap: wrap; gap: 5px 12px; margin-top: 6px; }
.tw-group { display: inline-flex; align-items: baseline; gap: 5px; max-width: 100%; color: var(--tw-muted); font-size: 11px; }
.tw-group-label { color: var(--tw-dim); font-family: var(--font-mono); }
.tw-group code { color: #cfc6b7; font-family: var(--font-mono); word-break: break-all; }
.tw-replace-box { display: flex; gap: 8px; margin-bottom: 10px; }
.tw-replace-output { margin: 0; min-height: 230px; padding: 13px 14px; border: 1px solid var(--tw-border); border-radius: 10px; background: var(--tw-code); color: #e9e1d3; font: 12.5px/1.7 var(--font-mono); white-space: pre-wrap; overflow-wrap: break-word; }
.tw-ref { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
[data-re-panel="replace"] > .tw-empty { position: static; padding: 18px 0 0; }
.tw-ref-btn { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; padding: 7px 9px; border: 1px solid var(--tw-border); border-radius: 8px; background: #15130f; color: var(--tw-muted); text-align: left; cursor: pointer; }
.tw-ref-btn:hover { border-color: rgba(209,138,100,.5); background: rgba(209,138,100,.07); }
.tw-ref-btn code { color: #e7a882; font: 600 12px var(--font-mono); }
.tw-ref-btn span { font-size: 10.5px; line-height: 1.35; }

.tw-jwt-input-pane { padding: 11px 16px 14px; background: var(--tw-panel); border-bottom: 1px solid var(--tw-border); }
.tw-jwt-input-pane .tw-pane-head { padding: 0 0 8px; border-bottom: 0; min-height: 0; }
.tw-jwt-textarea { display: block; width: 100%; min-height: 108px; max-height: 220px; resize: vertical; padding: 11px 13px; border: 1px solid var(--tw-border); border-radius: 10px; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 12.5px/1.65 var(--font-mono); word-break: break-all; }
.tw-token-strip { display: flex; align-items: center; gap: 4px; margin-top: 9px; color: var(--tw-muted); font: 700 9.5px var(--font-sans); letter-spacing: .07em; text-transform: uppercase; }
.tw-token-seg { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 4px 8px; border: 1px solid; border-radius: 5px; }
.tw-token-seg.part-header { color: #f0b18e; border-color: rgba(209,138,100,.4); background: rgba(209,138,100,.1); }
.tw-token-seg.part-payload { color: #bfd6b7; border-color: rgba(156,186,150,.4); background: rgba(156,186,150,.1); }
.tw-token-seg.part-sig { color: #e3c17d; border-color: rgba(213,173,106,.4); background: rgba(213,173,106,.1); }
.tw-token-dot { color: #6f675c; }
.tw-token-empty { color: var(--tw-dim); font: 500 10.5px var(--font-mono); letter-spacing: 0; text-transform: none; }
.tw-jwt-layout { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap: 1px; background: var(--tw-border); }
.tw-jwt-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; padding: 14px; background: var(--tw-panel); }
.tw-card { overflow: hidden; border: 1px solid var(--tw-border); border-radius: 12px; background: #15130f; }
.tw-card-head { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 8px 11px; border-bottom: 1px solid var(--tw-border); background: var(--tw-panel); }
.tw-card-title { color: var(--tw-muted); font-size: 10.5px; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; }
.tw-badge { display: inline-flex; align-items: center; min-height: 21px; padding: 0 7px; border: 1px solid transparent; border-radius: var(--radius-pill); background: rgba(243,236,223,.06); color: var(--tw-muted); font: 700 10px/1 var(--font-sans); white-space: nowrap; }
.tw-badge.is-ok, .tw-badge-ok { background: rgba(156,186,150,.14); border-color: rgba(156,186,150,.3); color: #c4dbbd; }
.tw-badge.is-warn, .tw-badge-warn { background: rgba(213,173,106,.14); border-color: rgba(213,173,106,.3); color: #e6c68c; }
.tw-badge.is-danger, .tw-badge-danger { background: rgba(240,139,118,.14); border-color: rgba(240,139,118,.3); color: #ffc1b1; }
.tw-badge.is-muted, .tw-badge-info { background: rgba(159,196,221,.12); border-color: rgba(159,196,221,.25); color: #b8d0e0; }
.tw-json-code { margin: 0; min-height: 54px; max-height: 240px; overflow: auto; padding: 12px 14px; background: var(--tw-code); color: #e9e1d3; font: 12px/1.65 var(--font-mono); white-space: pre; }
.tw-claims { max-height: 310px; overflow: auto; padding: 2px 12px 8px; }
.tw-claim { display: grid; grid-template-columns: minmax(96px, 132px) minmax(0, 1fr); gap: 10px; padding: 8px 2px; border-bottom: 1px solid rgba(243,236,223,.07); align-items: start; }
.tw-claim:last-child { border-bottom: 0; }
.tw-claim-key { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.tw-claim-key code { color: #e7a882; font: 600 11.5px var(--font-mono); word-break: break-word; }
.tw-claim-key span { color: var(--tw-dim); font-size: 10px; }
.tw-claim-value { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.tw-claim-value code { color: #e9e1d3; font: 11.5px/1.55 var(--font-mono); white-space: pre-wrap; word-break: break-word; }
.tw-claim-note { color: var(--tw-muted); font-size: 10.5px; }
.tw-claim.is-danger .tw-claim-note { color: #ffb3a2; }
.tw-claim.is-warn .tw-claim-note { color: #e6c68c; }
.tw-check-list { padding: 2px 12px; }
.tw-check { display: flex; gap: 9px; padding: 9px 0; border-bottom: 1px solid rgba(243,236,223,.07); }
.tw-check:last-child { border-bottom: 0; }
.tw-check-dot { width: 7px; height: 7px; flex: 0 0 7px; margin-top: 5px; border-radius: 50%; background: var(--tw-dim); }
.tw-check-ok .tw-check-dot { background: var(--tw-sage); }
.tw-check-warn .tw-check-dot { background: var(--tw-amber); }
.tw-check-danger .tw-check-dot { background: var(--tw-danger); }
.tw-check-info .tw-check-dot { background: #8fa9bd; }
.tw-check-body { flex: 1; min-width: 0; }
.tw-check-top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tw-check-label { color: #e9e1d3; font: 700 10.5px var(--font-sans); letter-spacing: .06em; text-transform: uppercase; }
.tw-check-text { margin: 3px 0 0; color: var(--tw-muted); font-size: 11.5px; line-height: 1.5; word-break: break-word; }
.tw-verify-body { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; }
.tw-verify-note { margin: 0; color: var(--tw-muted); font-size: 11.5px; line-height: 1.55; }
.tw-field { display: flex; flex-direction: column; gap: 5px; }
.tw-field > span { color: var(--tw-muted); font: 700 11px var(--font-sans); }
.tw-key-input { width: 100%; resize: vertical; padding: 9px 10px; border: 1px solid var(--tw-border); border-radius: 9px; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 11.5px/1.55 var(--font-mono); }
.tw-field-inline { flex-direction: row; align-items: center; justify-content: space-between; gap: 10px; }
.tw-field-inline > span { margin-right: auto; }
.tw-verify-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.tw-verify-result { padding: 9px 10px; border: 1px solid; border-radius: 8px; font-size: 11.5px; line-height: 1.5; word-break: break-word; }
.tw-verify-result.is-ok { background: rgba(156,186,150,.12); border-color: rgba(156,186,150,.35); color: #cfe0ca; }
.tw-verify-result.is-danger { background: rgba(240,139,118,.12); border-color: rgba(240,139,118,.35); color: #ffc1b1; }
.tw-verify-result.is-warn { background: rgba(213,173,106,.12); border-color: rgba(213,173,106,.35); color: #edd09b; }
.tw-card-actions { display: flex; flex-wrap: wrap; gap: 8px; }

.tw-b64-body { padding: 12px; }
.tw-b64-area { display: block; width: 100%; height: clamp(280px, 40vh, 420px); resize: vertical; padding: 12px 14px; border: 1px solid var(--tw-border); border-radius: 10px; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 12.5px/1.65 var(--font-mono); white-space: pre-wrap; overflow-wrap: break-word; }
.tw-b64-area::placeholder { color: var(--tw-dim); }
.tw-b64-file-panel { padding: 14px 16px 16px; background: var(--tw-panel); }
.tw-drop { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 26px 18px; border: 1.5px dashed rgba(243,236,223,.22); border-radius: 12px; background: #15130f; text-align: center; cursor: pointer; transition: border-color var(--duration-fast) ease, background var(--duration-fast) ease; }
.tw-drop:hover, .tw-drop:focus-visible { border-color: var(--tw-accent); background: rgba(209,138,100,.06); }
.tw-drop-icon { width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 10px; background: rgba(209,138,100,.14); color: #f0b18e; font-size: 18px; }
.tw-drop strong { color: var(--tw-ink); font-size: 13.5px; }
.tw-drop > span:last-child { color: var(--tw-muted); font-size: 11.5px; line-height: 1.5; }
.tw-b64-file-result { margin-top: 12px; overflow: hidden; border: 1px solid var(--tw-border); border-radius: 12px; background: #15130f; }
.tw-b64-file-head { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; padding: 10px 12px; border-bottom: 1px solid var(--tw-border); }
.tw-b64-thumb { width: 44px; height: 44px; flex: 0 0 44px; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid var(--tw-border); border-radius: 8px; background: var(--tw-code); }
.tw-b64-thumb img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; }
.tw-file-glyph { color: #f0b18e; font: 700 10px var(--font-mono); }
.tw-b64-file-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; margin-right: auto; }
.tw-b64-file-meta strong { color: var(--tw-ink); font-size: 12.5px; overflow-wrap: anywhere; }
.tw-b64-file-meta span { color: var(--tw-muted); font-size: 11px; }
.tw-b64-file-result .tw-b64-area { height: 220px; border: 0; border-radius: 0; }
.tw-b64-file-empty { padding: 18px 0 2px; color: var(--tw-muted); font-size: 12px; text-align: center; }
.tw-b64-decode-box { margin-top: 14px; padding: 0 12px; border: 1px solid var(--tw-border); border-radius: 12px; background: #15130f; }
.tw-b64-decode-box summary { padding: 11px 0; color: var(--tw-ink); font-size: 12.5px; font-weight: 700; cursor: pointer; }
.tw-b64-decode-box[open] { padding-bottom: 12px; }
.tw-b64-decode-box .tw-b64-area { height: 110px; margin-bottom: 8px; }
.tw-b64-decode-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; color: var(--tw-muted); font-size: 11.5px; }

.dw-inputs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1px; background: var(--tw-border); }
.dw-pane { display: flex; flex-direction: column; min-width: 0; background: var(--tw-panel); }
.dw-pane.is-dragging { box-shadow: inset 0 0 0 2px var(--tw-accent); }
.dw-editor { display: grid; grid-template-columns: 42px minmax(0, 1fr); height: clamp(190px, 26vh, 250px); overflow: hidden; background: var(--tw-code); font: 12.5px/1.65 var(--font-mono); }
.dw-gutter { overflow: hidden; padding: 11px 7px 11px 0; border-right: 1px solid rgba(243,236,223,.06); color: #5f584d; text-align: right; user-select: none; }
.dw-gutter > div { will-change: transform; }
.dw-gutter span { display: block; height: 20.625px; line-height: 20.625px; font-size: 10.5px; }
.dw-editor textarea { width: 100%; height: 100%; padding: 11px 12px; border: 0; outline: none; resize: none; overflow: auto; background: transparent; color: #e9e1d3; font: inherit; line-height: inherit; white-space: pre; tab-size: 2; }
.dw-result-wrap { position: relative; border-top: 1px solid var(--tw-border); background: var(--tw-code); }
.dw-result { height: clamp(300px, 44vh, 520px); overflow: auto; background: var(--tw-code); font: 12.5px/1.7 var(--font-mono); }
.dw-result-wrap > .tw-empty { position: absolute; inset: 0; }
.dw-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border-bottom: 1px solid rgba(243,236,223,.04); }
.dw-cell { display: grid; grid-template-columns: 40px minmax(0, 1fr); min-width: 0; }
.dw-cell + .dw-cell { border-left: 1px solid var(--tw-border); }
.dw-ln { padding: 1px 6px 1px 0; background: rgba(0,0,0,.16); color: #5f584d; text-align: right; font-size: 10.5px; user-select: none; }
.dw-code { padding: 1px 10px; white-space: pre-wrap; overflow-wrap: anywhere; color: #cfc8bb; }
.dw-old .dw-code.dw-del { background: rgba(240,139,118,.11); color: #ffd3c7; }
.dw-new .dw-code.dw-ins { background: rgba(156,186,150,.11); color: #d5e7cf; }
.dw-cell.is-empty { background: rgba(243,236,223,.025); }
.dw-word-del { border-radius: 2px; background: rgba(240,139,118,.35); color: #fff0ea; }
.dw-word-ins { border-radius: 2px; background: rgba(156,186,150,.35); color: #f1f8ee; }
.dw-unified { display: flex; flex-direction: column; }
.dw-line { display: grid; grid-template-columns: 40px 20px minmax(0, 1fr); }
.dw-line .dw-ln { padding-right: 7px; }
.dw-sign { color: var(--tw-dim); text-align: center; user-select: none; }
.dw-line code { padding: 1px 10px 1px 0; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; color: #cfc8bb; }
.dw-line-del { background: rgba(240,139,118,.1); }
.dw-line-del .dw-sign { color: #f0a090; }
.dw-line-del code { color: #ffd3c7; }
.dw-line-ins { background: rgba(156,186,150,.1); }
.dw-line-ins .dw-sign { color: #a9c9a1; }
.dw-line-ins code { color: #d5e7cf; }

.cw-input-row { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 14px; padding: 13px 16px; background: var(--tw-panel); border-bottom: 1px solid var(--tw-border); }
.cw-expr-wrap { flex: 1 1 320px; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 13px; border: 1px solid var(--tw-border); border-radius: 10px; background: var(--tw-code); }
.cw-expr-wrap:focus-within { border-color: var(--tw-accent); box-shadow: 0 0 0 2px rgba(209,138,100,.18); }
.cw-expr-label { color: var(--tw-accent); font: 700 10px var(--font-mono); letter-spacing: .09em; text-transform: uppercase; }
.cw-expr { flex: 1; min-width: 0; padding: 9px 0; border: 0; outline: none; background: transparent; color: var(--tw-ink); font: 700 16px/1.4 var(--font-mono); letter-spacing: .05em; }
.cw-fields { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; padding: 12px 16px; background: #15130f; border-bottom: 1px solid var(--tw-border); }
.cw-field { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; min-width: 0; padding: 9px 10px; border: 1px solid var(--tw-border); border-radius: 9px; background: var(--tw-panel); color: var(--tw-muted); text-align: left; cursor: pointer; }
.cw-field:hover { border-color: rgba(209,138,100,.45); background: rgba(209,138,100,.06); }
.cw-field:focus-visible { outline: 2px solid var(--tw-accent); outline-offset: 2px; }
.cw-field.is-error { border-color: rgba(240,139,118,.65); background: rgba(240,139,118,.1); }
.cw-field-label { color: var(--tw-dim); font: 700 9.5px var(--font-sans); letter-spacing: .07em; text-transform: uppercase; }
.cw-field code { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #e7a882; font: 700 13px var(--font-mono); }
.cw-field-range { color: var(--tw-dim); font: 500 9.5px var(--font-mono); }
.cw-grid { display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); gap: 1px; background: var(--tw-border); }
.cw-card { display: flex; flex-direction: column; min-width: 0; background: var(--tw-panel); }
.cw-card-head { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 9px 12px; border-bottom: 1px solid var(--tw-border); background: #1b1814; }
.cw-card-body { padding: 14px 16px 16px; }
.cw-desc { margin: 0; color: var(--tw-ink); font: 600 16px/1.55 var(--font-display); letter-spacing: -.01em; }
.cw-desc.is-muted { color: var(--tw-muted); font-family: var(--font-sans); font-size: 13px; font-weight: 500; }
.cw-note { margin: 10px 0 0; color: #e6c68c; font-size: 11.5px; line-height: 1.55; }
.cw-legend { display: flex; flex-wrap: wrap; gap: 6px 13px; margin-top: 14px; color: var(--tw-muted); font-size: 10.5px; }
.cw-legend code { color: #e7a882; font-family: var(--font-mono); }
.cw-runs-wrap { position: relative; min-height: 280px; padding: 8px 12px 12px; }
.cw-runs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.cw-run { display: flex; align-items: baseline; gap: 10px; padding: 8px 2px; border-bottom: 1px solid rgba(243,236,223,.07); font: 12.5px var(--font-mono); }
.cw-run:last-child { border-bottom: 0; }
.cw-run-idx { flex: 0 0 18px; width: 18px; color: var(--tw-dim); font: 700 10px var(--font-mono); }
.cw-run time { flex: 1; min-width: 0; color: var(--tw-ink); }
.cw-weekday { margin-left: 4px; color: var(--tw-muted); font: 500 11px var(--font-sans); }
.cw-rel { color: var(--tw-sage); font: 500 10.5px var(--font-sans); white-space: nowrap; }


.cv-textarea { display: block; width: 100%; height: clamp(320px, 46vh, 500px); resize: vertical; padding: 14px 16px; border: 0; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 12.5px/1.65 var(--font-mono); tab-size: 2; white-space: pre; overflow: auto; }
.cv-textarea::placeholder { color: var(--tw-dim); }
.cv-textarea:focus-visible { box-shadow: inset 0 0 0 2px rgba(209,138,100,.35); }
.cv-out-wrap { display: flex; flex-direction: column; min-height: clamp(320px, 46vh, 500px); background: var(--tw-code); }
.cv-code-view { position: relative; flex: 1; min-height: 0; height: clamp(320px, 46vh, 500px); }
.cv-output { height: 100%; margin: 0; overflow: auto; padding: 14px 16px; color: #e9e1d3; font: 12.5px/1.65 var(--font-mono); white-space: pre; tab-size: 2; }
.cv-preview-view { display: flex; flex-direction: column; min-height: 0; height: clamp(320px, 46vh, 500px); }
.cv-cols { display: flex; flex: 0 0 auto; flex-wrap: wrap; gap: 6px; align-content: flex-start; max-height: 104px; overflow: auto; padding: 8px 12px; border-bottom: 1px solid var(--tw-border); background: var(--tw-panel); }
.cv-col-chip { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-height: 24px; padding: 0 8px; border: 1px solid var(--tw-border); border-radius: 999px; background: #15130f; color: var(--tw-soft); font: 600 10.5px/1.3 var(--font-mono); cursor: pointer; }
.cv-col-chip:hover { border-color: rgba(209,138,100,.5); color: var(--tw-ink); }
.cv-col-chip:focus-visible { outline: 2px solid var(--tw-accent); outline-offset: 2px; }
.cv-col-chip b { color: var(--tw-muted); font: 700 9.5px var(--font-sans); letter-spacing: .04em; text-transform: uppercase; }
.cv-col-chip.is-forced { border-color: rgba(209,138,100,.6); background: rgba(209,138,100,.12); color: #f0b18e; }
.cv-col-chip.is-forced b { color: #f0b18e; }
.cv-col-chip.is-static { cursor: default; }
.cv-col-chip.is-static:hover { border-color: var(--tw-border); color: var(--tw-soft); }
.cv-opt-group { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; }
.cv-table-wrap { position: relative; flex: 1; min-height: 0; overflow: auto; }
.cv-table { border-collapse: collapse; min-width: 100%; font: 11.5px/1.55 var(--font-mono); }
.cv-table th { position: sticky; top: 0; z-index: 1; padding: 8px 10px; border-bottom: 1px solid var(--tw-border-strong); border-right: 1px solid rgba(243,236,223,.06); background: #211d17; color: #e7a882; text-align: left; white-space: nowrap; }
.cv-table th small { display: block; margin-top: 2px; color: var(--tw-dim); font: 600 9.5px var(--font-sans); letter-spacing: .04em; text-transform: uppercase; }
.cv-table td { max-width: 340px; padding: 6px 10px; border-bottom: 1px solid rgba(243,236,223,.06); border-right: 1px solid rgba(243,236,223,.04); color: #cfc8bb; vertical-align: top; white-space: pre-wrap; overflow-wrap: anywhere; }
.cv-table tbody tr:nth-child(even) td { background: rgba(243,236,223,.02); }
.cv-num { color: #e3c17d; }
.cv-bool { color: #9fc4dd; }
.cv-null { color: var(--tw-dim); font-style: italic; }
.cv-warn { padding: 8px 18px; border-bottom: 1px solid rgba(213,173,106,.25); background: rgba(213,173,106,.1); color: #e6c68c; font-size: 11.5px; line-height: 1.5; }

.sb-input-row { display: flex; align-items: flex-end; flex-wrap: wrap; gap: 10px 12px; padding: 13px 16px; border-bottom: 1px solid var(--tw-border); background: var(--tw-panel); }
.sb-input-wrap { flex: 1 1 360px; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.sb-input-label { color: var(--tw-muted); font: 700 10px var(--font-sans); letter-spacing: .09em; text-transform: uppercase; }
.sb-input { width: 100%; min-height: 46px; padding: 0 13px; border: 1px solid var(--tw-border); border-radius: 10px; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 700 16px/1.4 var(--font-mono); letter-spacing: .02em; }
.sb-input::placeholder { color: var(--tw-dim); }
.sb-input:focus-visible { border-color: var(--tw-accent); box-shadow: 0 0 0 2px rgba(209,138,100,.18); }
.sb-summary-wrap { position: relative; min-height: 150px; padding: 12px; border-bottom: 1px solid var(--tw-border); background: #15130f; }
.sb-summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.sb-card { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 10px 11px; border: 1px solid var(--tw-border); border-radius: 10px; background: var(--tw-panel); }
.sb-card-label { color: var(--tw-dim); font: 700 9.5px var(--font-sans); letter-spacing: .07em; text-transform: uppercase; }
.sb-card-value { color: var(--tw-ink); font: 700 12.5px/1.45 var(--font-mono); overflow-wrap: anywhere; }
.sb-card:first-child .sb-card-value { color: #f0b18e; }
.sb-card:nth-child(2) .sb-card-value { color: #b7d1a8; }
.sb-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap: 1px; background: var(--tw-border); }
.sb-card-panel { display: flex; flex-direction: column; min-width: 0; background: var(--tw-panel); }
.sb-panel-head { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; min-height: 42px; padding: 9px 12px; border-bottom: 1px solid var(--tw-border); background: #1b1814; }
.sb-panel-body { position: relative; flex: 1; min-height: 170px; padding: 12px 14px; }
.sb-panel-body > .tw-empty { position: static; padding: 24px 8px; }
.sb-bit-row { display: flex; flex-direction: column; gap: 5px; }
.sb-bit-label { color: var(--tw-muted); font: 700 9.5px var(--font-sans); letter-spacing: .07em; text-transform: uppercase; }
.sb-bits { padding: 9px 10px; border: 1px solid var(--tw-border); border-radius: 9px; background: var(--tw-code); color: #6f675c; font: 700 11.5px/1.75 var(--font-mono); word-break: break-all; }
.sb-bit-net { color: #e7a882; }
.sb-bit-host { color: #9cba96; }
.sb-meta-row { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 10px; color: var(--tw-muted); font: 500 11px var(--font-sans); }
.sb-meta-row b { color: var(--tw-dim); font-weight: 700; }
.sb-meta-row code { color: var(--tw-soft); font-family: var(--font-mono); overflow-wrap: anywhere; }
.sb-expanded { display: flex; flex-direction: column; gap: 4px; margin-top: 10px; }
.sb-expanded code { padding: 7px 9px; border: 1px solid var(--tw-border); border-radius: 8px; background: var(--tw-code); color: #cfc8bb; font: 11.5px/1.6 var(--font-mono); overflow-wrap: anywhere; }
.sb-split-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; color: var(--tw-muted); font-size: 11.5px; }
.sb-prefix-input { width: 72px; min-height: 30px; padding: 0 8px; border: 1px solid var(--tw-border); border-radius: 8px; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 700 12px var(--font-mono); }
.sb-prefix-input:focus-visible { border-color: var(--tw-accent); box-shadow: 0 0 0 2px rgba(209,138,100,.18); }
.sb-split-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.sb-split-item { display: flex; align-items: center; gap: 9px; padding: 7px 0; border-bottom: 1px solid rgba(243,236,223,.07); }
.sb-split-item:last-child { border-bottom: 0; }
.sb-split-index { flex: 0 0 22px; color: var(--tw-dim); font: 700 10px var(--font-mono); }
.sb-split-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.sb-split-main code { color: #e7a882; font: 600 12px var(--font-mono); overflow-wrap: anywhere; }
.sb-split-main span { color: var(--tw-muted); font: 500 10.5px var(--font-mono); overflow-wrap: anywhere; }
.sb-split-meta { margin-left: auto; color: var(--tw-muted); font: 500 10.5px var(--font-mono); }
.sb-split-error { margin: 0 0 8px; color: #ffc1b1; font-size: 11.5px; line-height: 1.5; }
.sb-check-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.sb-check-input { flex: 1 1 200px; min-width: 0; min-height: 34px; padding: 0 10px; border: 1px solid var(--tw-border); border-radius: 8px; outline: none; background: var(--tw-code); color: var(--tw-ink); font: 12px var(--font-mono); }
.sb-check-input:focus-visible { border-color: var(--tw-accent); box-shadow: 0 0 0 2px rgba(209,138,100,.18); }
.sb-check-result { margin-top: 10px; padding: 9px 10px; border: 1px solid var(--tw-border); border-radius: 8px; color: var(--tw-muted); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }
.sb-check-result.is-muted { background: #15130f; }
.sb-check-result.is-ok { border-color: rgba(156,186,150,.35); background: rgba(156,186,150,.12); color: #cfe0ca; }
.sb-check-result.is-warn { border-color: rgba(213,173,106,.35); background: rgba(213,173,106,.12); color: #edd09b; }
.sb-check-result.is-error { border-color: rgba(240,139,118,.35); background: rgba(240,139,118,.12); color: #ffc1b1; }
.sb-snippets { display: flex; flex-direction: column; gap: 10px; }
.sb-snippet { overflow: hidden; border: 1px solid var(--tw-border); border-radius: 10px; background: #15130f; }
.sb-snippet-head { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-bottom: 1px solid var(--tw-border); background: var(--tw-panel); }
.sb-snippet-head strong { color: var(--tw-soft); font: 700 11px var(--font-sans); }
.sb-snippet pre { margin: 0; padding: 10px 12px; overflow: auto; color: #e9e1d3; font: 11.5px/1.6 var(--font-mono); white-space: pre; }

@media (max-width: 900px) {
  .tw-split, .tw-jwt-layout { grid-template-columns: 1fr; }
  .tw-code { height: 340px; }
  .tw-tree-wrap { height: 380px; }
  .tw-re-editor, .tw-pane-re-result > [data-re-panel] { height: 340px; }
  .dw-inputs { grid-template-columns: 1fr; }
  .cw-grid { grid-template-columns: 1fr; }
  .sb-grid { grid-template-columns: 1fr; }
  .sb-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .tools-main { padding-left: var(--space-4); padding-right: var(--space-4); }
  .tools-grid { grid-template-columns: 1fr; }
  .tool-card { padding: 20px; }
  .tw-workbench { border-radius: 16px; margin-left: -4px; margin-right: -4px; }
  .tw-bar, .tw-toolbar, .tw-re-bar { padding-left: 12px; padding-right: 12px; }
  .tw-bar-actions { flex-wrap: wrap; }
  .tw-bar-actions .tw-select { max-width: 100%; flex: 1 1 150px; }
  .tw-brand strong { font-size: 15.5px; }
  .tw-code { grid-template-columns: 38px minmax(0, 1fr); font-size: 12px; }
  pre.tw-highlight, textarea.tw-input { padding: 12px 12px; }
  .tw-ref { grid-template-columns: 1fr; }
  .tw-claim { grid-template-columns: 1fr; gap: 4px; }
  .tw-statusbar { padding-left: 12px; padding-right: 12px; }
  .tw-local { margin-left: 0; }
  .tw-jwt-col { padding: 10px; }
  .tw-pane-re-result > [data-re-panel] { padding: 10px; }
  .tw-match-pos { margin-left: 0; }
  .tw-code { height: 290px; }
  .tw-tree-wrap { height: 320px; }
  .tw-re-editor, .tw-pane-re-result > [data-re-panel] { height: 280px; }
  .tw-b64-area { height: 260px; }
  .dw-editor { height: 190px; }
  .dw-result { height: 360px; }
  .dw-result.dw-split .dw-row { min-width: 620px; }
  .cw-input-row { padding: 12px; }
  .cw-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 10px 12px; }
  .cw-runs-wrap { min-height: 180px; }
  .cv-textarea, .cv-out-wrap, .cv-code-view, .cv-preview-view { height: 300px; }
  .cv-warn { padding-left: 12px; padding-right: 12px; }
  .sb-input-row { padding: 12px; }
  .sb-input { font-size: 14px; }
  .sb-summary-wrap { padding: 10px; }
  .sb-panel-body { padding: 10px 12px; }
  .sb-panel-head { padding-left: 10px; padding-right: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .tw-workbench *, .tools-grid * { transition: none !important; animation: none !important; }
}
`;

function jsonMarkup(zh) {
  const sample = JSON.stringify({
    service: 'Oh My Share',
    version: 2,
    billing: { active: true, plan: 'free' },
    tools: [
      { id: 'json', name: 'JSON Workbench', local: true },
      { id: 'regex', name: 'Regex Workbench', local: true },
      { id: 'jwt', name: 'JWT Inspector', local: true },
      { id: 'base64', name: 'Base64 Studio', local: true },
    ],
    limits: { maxSizeMb: 8, keyboardShortcuts: true },
    meta: { updated: '2026-01-01T00:00:00Z', tags: ['developer', 'browser', 'private'] },
  }, null, 2);
  return `<div class="tw-workbench" data-tool-root data-tool="json">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">{ }</span><div><strong>${zh ? 'JSON 工作台' : 'JSON Workbench'}</strong><span>${zh ? '校验 · 格式化 · 浏览' : 'Validate · format · explore'}</span></div></div>
    <div class="tw-bar-actions">
      <button type="button" class="tw-btn" data-json-upload-btn data-track="upload">${zh ? '上传文件' : 'Upload'}</button>
      <input type="file" accept=".json,.txt,.log,application/json,text/plain" data-json-file hidden>
      <button type="button" class="tw-btn" data-json-sample>${zh ? '示例' : 'Sample'}</button>
      <button type="button" class="tw-btn tw-btn-ghost" data-json-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="tw-toolbar">
    <div class="tw-seg" role="group" aria-label="${esc(zh ? '输出模式' : 'Output mode')}">
      <button type="button" class="tw-seg-btn is-active" data-json-mode="pretty" aria-pressed="true">${zh ? '格式化' : 'Pretty'}</button>
      <button type="button" class="tw-seg-btn" data-json-mode="minify" aria-pressed="false">${zh ? '压缩' : 'Minified'}</button>
    </div>
    <label class="tw-opt">${zh ? '缩进' : 'Indent'} <select class="tw-select" data-json-indent><option value="2">2 ${zh ? '空格' : 'spaces'}</option><option value="4">4 ${zh ? '空格' : 'spaces'}</option><option value="tab">Tab</option></select></label>
    <label class="tw-opt tw-check"><input type="checkbox" data-json-sort> ${zh ? '键排序' : 'Sort keys'}</label>
    <span class="tw-spacer"></span>
    <button type="button" class="tw-btn tw-btn-primary" data-json-format>${zh ? '格式化' : 'Format'} <kbd>⌘↵</kbd></button>
  </div>
  <div class="tw-alert" data-json-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-json-alert-text></span><button type="button" class="tw-alert-action" data-json-jump hidden>${zh ? '跳到错误行' : 'Go to line'}</button></div>
  <div class="tw-split">
    <section class="tw-pane">
      <div class="tw-pane-head"><span class="tw-pane-title">${zh ? '输入' : 'Source'}</span><span class="tw-pane-meta" data-json-input-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-json-paste>${zh ? '粘贴' : 'Paste'}</button></div>
      <div class="tw-code tw-editor" data-json-editor>
        <div class="tw-gutter"><div class="tw-gutter-inner" data-json-gutter aria-hidden="true"></div></div>
        <div class="tw-code-main">
          <pre class="tw-highlight" aria-hidden="true"><code data-json-highlight></code></pre>
          <textarea class="tw-input" data-json-input spellcheck="false" wrap="off" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? 'JSON 输入' : 'JSON input')}" placeholder="${esc(zh ? '在这里粘贴 JSON…' : 'Paste JSON here…')}">${esc(sample)}</textarea>
        </div>
      </div>
    </section>
    <section class="tw-pane">
      <div class="tw-pane-head">
        <span class="tw-pane-title">${zh ? '结果' : 'Result'}</span>
        <div class="tw-seg" role="tablist" aria-label="${esc(zh ? '结果视图' : 'Result view')}">
          <button type="button" class="tw-seg-btn is-active" data-json-view="code" role="tab" aria-selected="true">${zh ? '代码' : 'Code'}</button>
          <button type="button" class="tw-seg-btn" data-json-view="tree" role="tab" aria-selected="false">${zh ? '树视图' : 'Tree'}</button>
        </div>
        <span class="tw-spacer"></span>
        <button type="button" class="tw-mini-btn" data-json-copy data-track="copy">${zh ? '复制' : 'Copy'}</button>
        <button type="button" class="tw-mini-btn" data-json-download data-track="download">${zh ? '下载' : 'Download'}</button>
      </div>
      <div class="tw-code tw-output-code" data-json-code-view>
        <div class="tw-gutter"><div class="tw-gutter-inner" data-json-out-gutter aria-hidden="true"></div></div>
        <div class="tw-code-main">
          <pre class="tw-highlight tw-output" data-json-output-scroll tabindex="0"><code data-json-output></code></pre>
          <div class="tw-empty" data-json-code-empty>${zh ? '格式化后的 JSON 会显示在这里' : 'Formatted JSON appears here'}</div>
        </div>
      </div>
      <div class="tw-tree-wrap" data-json-tree-view hidden>
        <div class="tw-tree-tools"><input class="tw-input-sm" data-json-filter placeholder="${esc(zh ? '筛选键或值…' : 'Filter keys or values…')}" aria-label="${esc(zh ? '筛选树视图' : 'Filter tree')}"><span class="tw-pane-meta" data-json-tree-meta></span></div>
        <div class="tw-tree" data-json-tree></div>
        <div class="tw-empty" data-json-tree-empty>${zh ? '解析 JSON 后可在这里浏览树结构' : 'Parse JSON to explore its tree'}</div>
      </div>
    </section>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-json-status><span class="tw-dot" aria-hidden="true"></span><span data-json-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-json-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function regexMarkup(zh) {
  const pattern = '(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})';
  const text = 'Invoice 1042 issued 2026-10-23, due 2026-11-22.\nInvoice 1043 issued 2026-12-01, due 2026-12-31.';
  const replacement = '$<month>/$<day>/$<year>';
  const flags = [
    ['g', zh ? '全局：查找所有匹配' : 'global — find every match'],
    ['i', zh ? '忽略大小写' : 'ignore case'],
    ['m', zh ? '多行：^ $ 匹配每行' : 'multiline ^ $'],
    ['s', zh ? 'dotAll：. 匹配换行' : 'dotAll — . matches newline'],
    ['u', zh ? 'Unicode 模式' : 'Unicode mode'],
    ['y', zh ? '粘性匹配' : 'sticky matching'],
  ];
  const flagButtons = flags.map(([flag, title]) => `<button type="button" class="tw-flag${flag === 'g' ? ' is-on' : ''}" data-re-flag="${flag}" aria-pressed="${flag === 'g' ? 'true' : 'false'}" title="${esc(title)}">${flag}</button>`).join('');
  const examples = [
    ['date', zh ? '日期 · 命名分组与替换' : 'Dates · named groups + replace'],
    ['email', zh ? '邮箱地址' : 'Email addresses'],
    ['url', zh ? 'URL 链接' : 'URLs'],
    ['ipv4', zh ? 'IPv4 地址' : 'IPv4 addresses'],
    ['uuid', zh ? 'UUID' : 'UUIDs'],
    ['log', zh ? '日志行 · 多行模式' : 'Log lines · multiline'],
  ];
  const exampleOptions = examples.map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join('');
  const tokens = [
    ['\\d', zh ? '数字' : 'digit'], ['\\w', zh ? '单词字符' : 'word character'], ['\\s', zh ? '空白字符' : 'whitespace'], ['.', zh ? '任意字符（不含换行）' : 'any char (not newline)'],
    ['^', zh ? '行 / 字符串开头' : 'start of line/string'], ['$', zh ? '行 / 字符串结尾' : 'end of line/string'], ['\\b', zh ? '单词边界' : 'word boundary'], ['+', zh ? '1 次或多次' : '1 or more times'],
    ['*', zh ? '0 次或多次' : '0 or more times'], ['?', zh ? '0 或 1 次' : '0 or 1 time'], ['{2,4}', zh ? '2 到 4 次' : '2 to 4 times'], ['[abc]', zh ? '字符集合' : 'character set'],
    ['[^abc]', zh ? '排除集合' : 'negated set'], ['(abc)', zh ? '捕获分组' : 'capture group'], ['(?:abc)', zh ? '非捕获分组' : 'non-capturing group'], ['(?<name>...)', zh ? '命名分组' : 'named group'],
    ['(?=...)', zh ? '正向先行断言' : 'positive lookahead'], ['(?!...)', zh ? '负向先行断言' : 'negative lookahead'], ['(?<=...)', zh ? '正向后行断言' : 'positive lookbehind'], ['(?<!...)', zh ? '负向后行断言' : 'negative lookbehind'],
    ['\\p{L}', zh ? 'Unicode 字母（需 u）' : 'Unicode letter (needs u)'],
  ];
  const refButtons = tokens.map(([token, label]) => `<button type="button" class="tw-ref-btn" data-re-insert="${esc(token)}" title="${esc(zh ? `插入 ${token}` : `Insert ${token}`)}"><code>${esc(token)}</code><span>${esc(label)}</span></button>`).join('');
  return `<div class="tw-workbench" data-tool-root data-tool="regex">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">.*</span><div><strong>${zh ? '正则工作台' : 'Regex Workbench'}</strong><span>${zh ? '实时匹配 · 分组 · 替换' : 'Live matching · groups · replace'}</span></div></div>
    <div class="tw-bar-actions">
      <select class="tw-select" data-re-example aria-label="${esc(zh ? '载入示例' : 'Load an example')}"><option value="">${zh ? '载入示例…' : 'Load an example…'}</option>${exampleOptions}</select>
      <button type="button" class="tw-btn" data-re-sample>${zh ? '默认示例' : 'Sample'}</button>
      <button type="button" class="tw-btn tw-btn-ghost" data-re-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="tw-re-bar">
    <div class="tw-re-pattern-wrap">
      <span class="tw-re-slash" aria-hidden="true">/</span>
      <input class="tw-re-pattern" data-re-pattern type="text" value="${esc(pattern)}" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? '正则模式' : 'Regex pattern')}" placeholder="${esc(zh ? '输入正则表达式（不含两侧斜杠）' : 'regular expression (no surrounding slashes)')}">
      <span class="tw-re-slash" aria-hidden="true">/</span>
    </div>
    <div class="tw-flags" role="group" aria-label="${esc(zh ? '正则 flags' : 'Regex flags')}">${flagButtons}</div>
    <button type="button" class="tw-btn" data-re-copy-code data-track="copy">${zh ? '复制 JS' : 'Copy JS'}</button>
  </div>
  <div class="tw-alert" data-re-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-re-alert-text></span></div>
  <div class="tw-split tw-split-re">
    <section class="tw-pane">
      <div class="tw-pane-head"><span class="tw-pane-title">${zh ? '测试文本' : 'Test string'}</span><span class="tw-pane-meta" data-re-count>${zh ? '0 个匹配' : '0 matches'}</span></div>
      <div class="tw-re-editor" data-re-editor>
        <pre class="tw-re-backdrop" aria-hidden="true"><code data-re-highlight></code></pre>
        <textarea class="tw-re-textarea" data-re-text spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? '测试文本' : 'Test string')}" placeholder="${esc(zh ? '在这里粘贴测试文本…' : 'Paste test text here…')}">${esc(text)}</textarea>
      </div>
    </section>
    <section class="tw-pane tw-pane-re-result">
      <div class="tw-pane-head">
        <div class="tw-seg" role="tablist" aria-label="${esc(zh ? '结果视图' : 'Result views')}">
          <button type="button" class="tw-seg-btn is-active" data-re-tab="matches" role="tab" aria-selected="true">${zh ? '匹配' : 'Matches'}</button>
          <button type="button" class="tw-seg-btn" data-re-tab="replace" role="tab" aria-selected="false">${zh ? '替换' : 'Replace'}</button>
          <button type="button" class="tw-seg-btn" data-re-tab="reference" role="tab" aria-selected="false">${zh ? '参考' : 'Reference'}</button>
        </div>
        <span class="tw-spacer"></span>
        <button type="button" class="tw-mini-btn" data-re-copy-matches data-track="copy">${zh ? '复制 JSON' : 'Copy JSON'}</button>
      </div>
      <div class="tw-re-panel" data-re-panel="matches">
        <div class="tw-re-summary" data-re-summary>${zh ? '0 个匹配' : '0 matches'}</div>
        <div class="tw-re-matches" data-re-matches></div>
        <div class="tw-empty tw-empty-inline" data-re-matches-empty>${zh ? '没有匹配，调整模式或测试文本。' : 'No matches — adjust the pattern or test string.'}</div>
      </div>
      <div class="tw-re-panel" data-re-panel="replace" hidden>
        <div class="tw-replace-box"><input class="tw-input-sm" data-re-replacement type="text" value="${esc(replacement)}" spellcheck="false" autocomplete="off" aria-label="${esc(zh ? '替换文本' : 'Replacement text')}" placeholder="${esc(zh ? '替换为… 支持 $1、$<name>、$&、$$' : 'Replace with… supports $1, $<name>, $&, $$')}"><button type="button" class="tw-btn" data-re-copy-replace data-track="copy">${zh ? '复制' : 'Copy'}</button></div>
        <pre class="tw-replace-output" data-re-replace-output></pre>
        <div class="tw-empty" data-re-replace-empty>${zh ? '替换后的文本会显示在这里' : 'Replaced text appears here.'}</div>
      </div>
      <div class="tw-re-panel" data-re-panel="reference" hidden>
        <div class="tw-ref">${refButtons}</div>
      </div>
    </section>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-re-status><span class="tw-dot" aria-hidden="true"></span><span data-re-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-re-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function jwtMarkup(zh) {
  const examples = [
    ['hs256', zh ? 'HS256 · 有效签名示例' : 'HS256 · valid signature'],
    ['expired', zh ? 'HS256 · 已过期' : 'HS256 · expired'],
    ['none', zh ? 'alg: none · 未签名' : 'alg: none · unsigned'],
  ];
  const exampleOptions = examples.map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join('');
  return `<div class="tw-workbench" data-tool-root data-tool="jwt">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">JWT</span><div><strong>${zh ? 'JWT 检查器' : 'JWT Inspector'}</strong><span>${zh ? '解码 · 声明 · 本地验签' : 'Decode · claims · local verification'}</span></div></div>
    <div class="tw-bar-actions">
      <select class="tw-select" data-jwt-example aria-label="${esc(zh ? '载入示例' : 'Load an example')}"><option value="">${zh ? '载入示例…' : 'Load an example…'}</option>${exampleOptions}</select>
      <button type="button" class="tw-btn tw-btn-ghost" data-jwt-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="tw-jwt-input-pane">
    <div class="tw-pane-head"><span class="tw-pane-title">${zh ? '编码后的 token' : 'Encoded token'}</span><span class="tw-pane-meta" data-jwt-input-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-jwt-paste>${zh ? '粘贴' : 'Paste'}</button></div>
    <textarea class="tw-jwt-textarea" data-jwt-input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="JWT" placeholder="${zh ? '粘贴 JWT（可带 Bearer 前缀）…' : 'Paste a JWT (an optional Bearer prefix is fine)…'}"></textarea>
    <div class="tw-token-strip" data-jwt-strip aria-hidden="true"><span class="tw-token-empty">header.payload.signature</span></div>
  </div>
  <div class="tw-alert" data-jwt-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-jwt-alert-text></span></div>
  <div class="tw-jwt-layout">
    <div class="tw-jwt-col">
      <section class="tw-card">
        <div class="tw-card-head"><span class="tw-card-title">Header</span><span class="tw-badge" data-jwt-alg-badge></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-jwt-copy-header data-track="copy">${zh ? '复制' : 'Copy'}</button></div>
        <pre class="tw-json-code"><code data-jwt-header></code></pre>
      </section>
      <section class="tw-card">
        <div class="tw-card-head">
          <div class="tw-seg" role="tablist" aria-label="${esc(zh ? 'payload 视图' : 'Payload view')}">
            <button type="button" class="tw-seg-btn is-active" data-jwt-payload-tab="claims" role="tab" aria-selected="true">${zh ? '声明' : 'Claims'}</button>
            <button type="button" class="tw-seg-btn" data-jwt-payload-tab="json" role="tab" aria-selected="false">JSON</button>
          </div>
          <span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-jwt-copy-payload data-track="copy">${zh ? '复制' : 'Copy'}</button>
        </div>
        <div data-jwt-payload-panel="claims"><div class="tw-claims" data-jwt-claims></div><div class="tw-empty tw-empty-inline" data-jwt-claims-empty>${zh ? '粘贴 JWT 查看声明' : 'Paste a JWT to inspect its claims'}</div></div>
        <div data-jwt-payload-panel="json" hidden><pre class="tw-json-code"><code data-jwt-payload></code></pre></div>
      </section>
    </div>
    <div class="tw-jwt-col">
      <section class="tw-card">
        <div class="tw-card-head"><span class="tw-card-title">${zh ? '检查' : 'Inspector'}</span></div>
        <div class="tw-check-list" data-jwt-checks></div>
      </section>
      <section class="tw-card">
        <div class="tw-card-head"><span class="tw-card-title">${zh ? '验证签名' : 'Verify signature'}</span><span class="tw-badge is-muted" data-jwt-verify-badge>${zh ? '未验证' : 'Not verified'}</span></div>
        <div class="tw-verify-body">
          <p class="tw-verify-note" data-jwt-verify-note></p>
          <label class="tw-field" data-jwt-key-field><span data-jwt-key-label>${zh ? '密钥' : 'Key'}</span><textarea class="tw-key-input" data-jwt-key rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"></textarea></label>
          <label class="tw-field tw-field-inline" data-jwt-enc-wrap><span>${zh ? '密钥编码' : 'Secret encoding'}</span><select class="tw-select" data-jwt-secret-encoding><option value="utf8">${zh ? 'UTF-8 文本' : 'UTF-8 text'}</option><option value="base64">Base64</option><option value="base64url">Base64URL</option></select></label>
          <div class="tw-verify-actions"><button type="button" class="tw-btn tw-btn-primary" data-jwt-verify data-track="verify">${zh ? '验证签名' : 'Verify signature'}</button></div>
          <div class="tw-verify-result" data-jwt-verify-result hidden role="status"></div>
        </div>
      </section>
      <div class="tw-card-actions"><button type="button" class="tw-btn" data-jwt-copy-decode data-track="copy">${zh ? '复制解码 JSON' : 'Copy decoded JSON'}</button><button type="button" class="tw-btn" data-jwt-download data-track="download">${zh ? '下载 .json' : 'Download .json'}</button></div>
    </div>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-jwt-status><span class="tw-dot" aria-hidden="true"></span><span data-jwt-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-jwt-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function base64Markup(zh) {
  return `<div class="tw-workbench" data-tool-root data-tool="base64">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">B64</span><div><strong>${zh ? 'Base64 工作室' : 'Base64 Studio'}</strong><span>${zh ? '文本 · 文件 · 图片 · Data URI' : 'Text · files · images · Data URI'}</span></div></div>
    <div class="tw-bar-actions"><button type="button" class="tw-btn tw-btn-ghost" data-b64-clear>${zh ? '清空' : 'Clear'}</button></div>
  </div>
  <div class="tw-toolbar">
    <div class="tw-seg" role="tablist" aria-label="${esc(zh ? '工作模式' : 'Mode')}">
      <button type="button" class="tw-seg-btn is-active" data-b64-mode="text" role="tab" aria-selected="true">${zh ? '文本' : 'Text'}</button>
      <button type="button" class="tw-seg-btn" data-b64-mode="file" role="tab" aria-selected="false">${zh ? '文件与图片' : 'File & image'}</button>
    </div>
    <div class="tw-seg" data-b64-direction-group role="group" aria-label="${esc(zh ? '方向' : 'Direction')}">
      <button type="button" class="tw-seg-btn is-active" data-b64-direction="encode" aria-pressed="true">${zh ? '编码' : 'Encode'}</button>
      <button type="button" class="tw-seg-btn" data-b64-direction="decode" aria-pressed="false">${zh ? '解码' : 'Decode'}</button>
    </div>
    <label class="tw-opt tw-check"><input type="checkbox" data-b64-urlsafe> URL-safe</label>
    <label class="tw-opt tw-check"><input type="checkbox" data-b64-wrap> ${zh ? '76 字符换行' : '76-char lines'}</label>
    <span class="tw-spacer"></span>
    <button type="button" class="tw-btn" data-b64-swap>${zh ? '交换 ⇄' : 'Swap ⇄'}</button>
  </div>
  <div class="tw-alert" data-b64-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-b64-alert-text></span></div>
  <div data-b64-text-panel>
    <div class="tw-split">
      <section class="tw-pane">
        <div class="tw-pane-head"><span class="tw-pane-title" data-b64-input-title>${zh ? '原始文本' : 'Plain text'}</span><span class="tw-pane-meta" data-b64-input-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-b64-paste>${zh ? '粘贴' : 'Paste'}</button></div>
        <div class="tw-b64-body"><textarea class="tw-b64-area" data-b64-input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? '输入' : 'Input')}">Hello, Oh My Share! 你好 👋</textarea></div>
      </section>
      <section class="tw-pane">
        <div class="tw-pane-head"><span class="tw-pane-title" data-b64-output-title>Base64 ${zh ? '输出' : 'output'}</span><span class="tw-pane-meta" data-b64-output-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-b64-copy data-track="copy">${zh ? '复制' : 'Copy'}</button><button type="button" class="tw-mini-btn" data-b64-download data-track="download">${zh ? '下载' : 'Download'}</button></div>
        <div class="tw-b64-body"><textarea class="tw-b64-area" data-b64-output spellcheck="false" readonly aria-label="${esc(zh ? 'Base64 输出' : 'Base64 output')}" placeholder="${esc(zh ? 'Base64 会显示在这里' : 'Base64 appears here')}"></textarea></div>
      </section>
    </div>
  </div>
  <div class="tw-b64-file-panel" data-b64-file-panel hidden>
    <div class="tw-drop" data-b64-drop data-track="upload" role="button" tabindex="0" aria-label="${esc(zh ? '选择要编码的文件' : 'Choose a file to encode')}">
      <span class="tw-drop-icon" aria-hidden="true">⇧</span>
      <strong>${zh ? '拖入文件，或点击选择' : 'Drop a file here, or click to browse'}</strong>
      <span>${zh ? '把任意文件编码为 Base64 或 Data URI · 最大 20 MB' : 'Encode any file as Base64 or a Data URI · up to 20 MB'}</span>
    </div>
    <input type="file" data-b64-file hidden>
    <div class="tw-b64-file-empty" data-b64-file-empty>${zh ? '还没有选择文件。' : 'No file selected yet.'}</div>
    <div class="tw-b64-file-result" data-b64-file-result hidden>
      <div class="tw-b64-file-head">
        <div class="tw-b64-thumb" data-b64-thumb></div>
        <div class="tw-b64-file-meta"><strong data-b64-file-name></strong><span data-b64-file-type></span></div>
        <button type="button" class="tw-mini-btn" data-b64-copy-file data-track="copy">${zh ? '复制 Base64' : 'Copy Base64'}</button>
        <button type="button" class="tw-mini-btn" data-b64-copy-uri data-track="copy">${zh ? '复制 Data URI' : 'Copy Data URI'}</button>
        <button type="button" class="tw-mini-btn" data-b64-download-file data-track="download">${zh ? '下载 .txt' : 'Download .txt'}</button>
      </div>
      <textarea class="tw-b64-area" data-b64-file-output spellcheck="false" readonly aria-label="${esc(zh ? '文件 Base64 输出' : 'File Base64 output')}"></textarea>
    </div>
    <details class="tw-b64-decode-box">
      <summary>${zh ? '把 Base64 或 Data URI 解码为文件' : 'Decode Base64 or Data URI to a file'}</summary>
      <textarea class="tw-b64-area" data-b64-decode-input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="${esc(zh ? 'data:image/png;base64,… 或原始 Base64' : 'data:image/png;base64,… or raw Base64')}"></textarea>
      <div class="tw-b64-decode-actions"><button type="button" class="tw-btn tw-btn-primary" data-b64-decode-file data-track="download">${zh ? '解码并下载' : 'Decode & download'}</button><span data-b64-decode-result role="status"></span></div>
    </details>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-b64-status><span class="tw-dot" aria-hidden="true"></span><span data-b64-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-b64-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function diffMarkup(zh) {
  const a = 'service: oh-my-share\nversion: 1.5.0\nregion: auto\nfeatures:\n  - paste-html\n  - custom-slugs\n  - gallery\nlimits:\n  anonymous_ttl_days: 7\n  max_upload_mb: 2\ntimeout_seconds: 30\nretry: 2';
  const b = 'service: oh-my-share\nversion: 1.6.0\nregion: auto\nfeatures:\n  - paste-html\n  - custom-slugs\n  - gallery\n  - tools-workbench\nlimits:\n  anonymous_ttl_days: 7\n  max_upload_mb: 2\ntimeout_seconds: 45\nretry: 3\nrelease_channel: stable';
  return `<div class="tw-workbench" data-tool-root data-tool="diff">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">≠</span><div><strong>${zh ? '文本对比' : 'Diff Checker'}</strong><span>${zh ? '实时对比 · 词级高亮 · 补丁' : 'Live compare · word highlights · patch'}</span></div></div>
    <div class="tw-bar-actions">
      <button type="button" class="tw-btn" data-dw-sample>${zh ? '示例' : 'Sample'}</button>
      <button type="button" class="tw-btn" data-dw-swap>${zh ? '交换 ⇄' : 'Swap ⇄'}</button>
      <button type="button" class="tw-btn tw-btn-ghost" data-dw-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="tw-toolbar">
    <div class="tw-seg" role="group" aria-label="${esc(zh ? '对比视图' : 'Diff view')}">
      <button type="button" class="tw-seg-btn is-active" data-dw-view="split" aria-pressed="true">${zh ? '并排' : 'Split'}</button>
      <button type="button" class="tw-seg-btn" data-dw-view="unified" aria-pressed="false">${zh ? '统一' : 'Unified'}</button>
    </div>
    <label class="tw-opt tw-check"><input type="checkbox" data-dw-ignore-ws> ${zh ? '忽略空白' : 'Ignore whitespace'}</label>
    <label class="tw-opt tw-check"><input type="checkbox" data-dw-ignore-case> ${zh ? '忽略大小写' : 'Ignore case'}</label>
    <span class="tw-spacer"></span>
    <button type="button" class="tw-btn" data-dw-copy data-track="copy">${zh ? '复制补丁' : 'Copy patch'}</button>
    <button type="button" class="tw-btn" data-dw-download data-track="download">${zh ? '下载 .patch' : 'Download .patch'}</button>
  </div>
  <div class="tw-alert" data-dw-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-dw-alert-text></span></div>
  <div class="dw-inputs">
    <section class="dw-pane" data-dw-pane="a">
      <div class="tw-pane-head"><span class="tw-pane-title">${zh ? '原版本' : 'Original'}</span><span class="tw-pane-meta" data-dw-a-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-dw-upload-a>${zh ? '上传' : 'Upload'}</button><input type="file" accept=".txt,.md,.log,.json,.csv,.yaml,.yml,.xml,.css,.js,.html,text/*" data-dw-file-a hidden></div>
      <div class="dw-editor"><div class="dw-gutter"><div data-dw-a-gutter aria-hidden="true"></div></div><textarea data-dw-a spellcheck="false" wrap="off" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? '原版本' : 'Original text')}">${esc(a)}</textarea></div>
    </section>
    <section class="dw-pane" data-dw-pane="b">
      <div class="tw-pane-head"><span class="tw-pane-title">${zh ? '新版本' : 'Modified'}</span><span class="tw-pane-meta" data-dw-b-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-dw-upload-b>${zh ? '上传' : 'Upload'}</button><input type="file" accept=".txt,.md,.log,.json,.csv,.yaml,.yml,.xml,.css,.js,.html,text/*" data-dw-file-b hidden></div>
      <div class="dw-editor"><div class="dw-gutter"><div data-dw-b-gutter aria-hidden="true"></div></div><textarea data-dw-b spellcheck="false" wrap="off" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? '新版本' : 'Modified text')}">${esc(b)}</textarea></div>
    </section>
  </div>
  <div class="dw-result-wrap">
    <div class="dw-result" data-dw-result tabindex="0" aria-label="${esc(zh ? '对比结果' : 'Diff result')}"></div>
    <div class="tw-empty" data-dw-empty>${zh ? '粘贴两个版本或载入示例开始对比。' : 'Paste two versions or load the sample to compare.'}</div>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-dw-status><span class="tw-dot" aria-hidden="true"></span><span data-dw-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-dw-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function cronMarkup(zh) {
  const presets = [
    ['*/5 * * * *', zh ? '每 5 分钟' : 'Every 5 minutes'],
    ['0 * * * *', zh ? '每小时整点' : 'Every hour'],
    ['0 0 * * *', zh ? '每天 00:00' : 'Daily at 00:00'],
    ['0 9 * * 1-5', zh ? '工作日 09:00' : 'Weekdays at 09:00'],
    ['30 8 * * 1', zh ? '每周一 08:30' : 'Mondays at 08:30'],
    ['0 0 1 * *', zh ? '每月 1 日' : '1st of the month'],
    ['0 0 * * 0', zh ? '每周日 00:00' : 'Sundays at 00:00'],
    ['0 */2 * * *', zh ? '每 2 小时' : 'Every 2 hours'],
    ['0 0 1 1 *', zh ? '每年 1 月 1 日' : 'Yearly on Jan 1'],
    ['@daily', '@daily'],
  ];
  const options = presets.map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join('');
  return `<div class="tw-workbench" data-tool-root data-tool="cron">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">5f</span><div><strong>${zh ? 'Cron 工作台' : 'Cron Workbench'}</strong><span>${zh ? '校验 · 解释 · 下次运行' : 'Validate · explain · next runs'}</span></div></div>
    <div class="tw-bar-actions">
      <select class="tw-select" data-cw-preset aria-label="${esc(zh ? '选择预设' : 'Choose a preset')}"><option value="">${zh ? '选择预设…' : 'Choose a preset…'}</option>${options}</select>
      <button type="button" class="tw-btn tw-btn-ghost" data-cw-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="cw-input-row">
    <div class="cw-expr-wrap"><span class="cw-expr-label">cron</span><input class="cw-expr" data-cw-input type="text" value="*/5 * * * *" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? 'Cron 表达式' : 'Cron expression')}" placeholder="*/5 * * * *"></div>
    <label class="tw-opt">${zh ? '时区' : 'Timezone'} <select class="tw-select" data-cw-timezone><option value="local">${zh ? '本地时间' : 'Local time'}</option><option value="utc">UTC</option></select></label>
    <button type="button" class="tw-btn tw-btn-primary" data-cw-copy data-track="copy">${zh ? '复制表达式' : 'Copy expression'}</button>
  </div>
  <div class="tw-alert" data-cw-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-cw-alert-text></span></div>
  <div class="cw-fields" data-cw-fields></div>
  <div class="cw-grid">
    <section class="cw-card">
      <div class="cw-card-head"><span class="tw-card-title">${zh ? '含义' : 'Meaning'}</span><span class="tw-badge is-muted" data-cw-zone>${zh ? '本地' : 'Local'}</span></div>
      <div class="cw-card-body">
        <p class="cw-desc" data-cw-desc></p>
        <p class="cw-note" data-cw-note></p>
        <div class="cw-legend"><span><code>*</code> ${zh ? '任意值' : 'any'}</span><span><code>*/5</code> ${zh ? '每 5 个单位' : 'every 5'}</span><span><code>1-5</code> ${zh ? '范围' : 'range'}</span><span><code>1,3,5</code> ${zh ? '列表' : 'list'}</span><span><code>MON-FRI</code> ${zh ? '名称' : 'names'}</span></div>
      </div>
    </section>
    <section class="cw-card">
      <div class="cw-card-head"><span class="tw-card-title">${zh ? '接下来运行时间' : 'Next runs'}</span><span class="tw-pane-meta" data-cw-count></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-cw-copy-runs data-track="copy">${zh ? '复制时间' : 'Copy times'}</button></div>
      <div class="cw-runs-wrap"><ol class="cw-runs" data-cw-runs></ol><div class="tw-empty tw-empty-inline" data-cw-empty>${zh ? '输入有效表达式后显示接下来 8 次运行时间。' : 'Enter a valid expression to see the next 8 runs.'}</div></div>
    </section>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-cw-status><span class="tw-dot" aria-hidden="true"></span><span data-cw-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-cw-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function csvMarkup(zh) {
  const sample = `id,zip,plan,seats,active,version,note,joined
1001,02134,Team,12,true,1.5.0,"Workspace ""North"", floor 2",2026-01-15
1002,10001,Free,1,false,2.0.0,"Line one
Line two",2026-02-02
1003,94107,Team,25,true,2.1.0,,2026-03-11`;
  return `<div class="tw-workbench cv-workbench" data-tool-root data-tool="csv">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">⇄</span><div><strong>${zh ? 'CSV ↔ JSON 工作台' : 'CSV ↔ JSON Studio'}</strong><span>${zh ? '解析 · 类型判断 · 预览 · 反向转换' : 'Parse · type decisions · preview · reverse'}</span></div></div>
    <div class="tw-bar-actions">
      <button type="button" class="tw-btn" data-cv-upload data-track="upload">${zh ? '上传文件' : 'Upload'}</button>
      <input type="file" accept=".csv,.tsv,.json,.jsonl,.txt,.log,text/csv,application/json,text/plain" data-cv-file hidden>
      <button type="button" class="tw-btn" data-cv-sample>${zh ? '示例' : 'Sample'}</button>
      <button type="button" class="tw-btn tw-btn-ghost" data-cv-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="tw-toolbar cv-toolbar">
    <div class="tw-seg" role="group" aria-label="${esc(zh ? '转换方向' : 'Conversion direction')}">
      <button type="button" class="tw-seg-btn is-active" data-cv-dir="csv2json" aria-pressed="true">CSV → JSON</button>
      <button type="button" class="tw-seg-btn" data-cv-dir="json2csv" aria-pressed="false">JSON → CSV</button>
    </div>
    <label class="tw-opt">${zh ? '分隔符' : 'Delimiter'} <select class="tw-select" data-cv-delimiter><option value="auto">${zh ? '自动检测' : 'Auto-detect'}</option><option value=",">${zh ? '逗号 ,' : 'Comma ,'}</option><option value=";">${zh ? '分号 ;' : 'Semicolon ;'}</option><option value="&#9;">${zh ? 'Tab' : 'Tab'}</option><option value="|">${zh ? '竖线 |' : 'Pipe |'}</option></select></label>
    <span class="cv-opt-group" data-cv-csv-opts>
      <label class="tw-opt tw-check"><input type="checkbox" data-cv-header checked> ${zh ? '首行是表头' : 'First row is header'}</label>
      <label class="tw-opt tw-check"><input type="checkbox" data-cv-trim> ${zh ? '去除首尾空白' : 'Trim whitespace'}</label>
      <label class="tw-opt tw-check"><input type="checkbox" data-cv-infer checked> ${zh ? '推断类型' : 'Infer types'}</label>
      <label class="tw-opt tw-check"><input type="checkbox" data-cv-empty-null> ${zh ? '空单元格为 null' : 'Empty as null'}</label>
      <label class="tw-opt tw-check"><input type="checkbox" data-cv-nested> ${zh ? '点号键嵌套' : 'Dotted keys → nested'}</label>
      <span class="tw-seg" role="group" aria-label="${esc(zh ? 'JSON 输出格式' : 'JSON output format')}">
        <button type="button" class="tw-seg-btn is-active" data-cv-format="json" aria-pressed="true">${zh ? 'JSON 数组' : 'JSON array'}</button>
        <button type="button" class="tw-seg-btn" data-cv-format="jsonl" aria-pressed="false">JSON Lines</button>
      </span>
    </span>
    <span class="cv-opt-group" data-cv-json-opts hidden>
      <label class="tw-opt tw-check"><input type="checkbox" data-cv-json-nested checked> ${zh ? '嵌套对象展开为点号列' : 'Flatten nested keys'}</label>
    </span>
    <span class="tw-spacer"></span>
    <button type="button" class="tw-btn tw-btn-primary" data-cv-run>${zh ? '转换' : 'Convert'} <kbd>⌘↵</kbd></button>
  </div>
  <div class="tw-alert" data-cv-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-cv-alert-text></span></div>
  <div class="cv-warn" data-cv-warnings role="status" hidden></div>
  <div class="tw-split cv-split">
    <section class="tw-pane">
      <div class="tw-pane-head"><span class="tw-pane-title" data-cv-input-title>${zh ? 'CSV 输入' : 'CSV input'}</span><span class="tw-pane-meta" data-cv-input-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-cv-paste>${zh ? '粘贴' : 'Paste'}</button></div>
      <textarea class="cv-textarea" data-cv-input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? 'CSV 或 JSON 输入' : 'CSV or JSON input')}" placeholder="${esc(zh ? '在这里粘贴 CSV 或 TSV…' : 'Paste CSV or TSV here…')}">${esc(sample)}</textarea>
    </section>
    <section class="tw-pane">
      <div class="tw-pane-head">
        <span class="tw-pane-title">${zh ? '结果' : 'Result'}</span>
        <div class="tw-seg" role="tablist" aria-label="${esc(zh ? '结果视图' : 'Result view')}">
          <button type="button" class="tw-seg-btn is-active" data-cv-view="code" role="tab" aria-selected="true">${zh ? '输出' : 'Output'}</button>
          <button type="button" class="tw-seg-btn" data-cv-view="preview" role="tab" aria-selected="false">${zh ? '预览' : 'Preview'}</button>
        </div>
        <span class="tw-spacer"></span>
        <button type="button" class="tw-mini-btn" data-cv-copy data-track="copy">${zh ? '复制' : 'Copy'}</button>
        <button type="button" class="tw-mini-btn" data-cv-download data-track="download">${zh ? '下载' : 'Download'}</button>
      </div>
      <div class="cv-out-wrap">
        <div class="cv-code-view" data-cv-code-view>
          <pre class="cv-output" data-cv-output tabindex="0" aria-label="${esc(zh ? '转换结果' : 'Converted output')}"></pre>
          <div class="tw-empty" data-cv-empty>${zh ? '转换后的 JSON 或 CSV 会显示在这里' : 'Converted JSON or CSV appears here'}</div>
        </div>
        <div class="cv-preview-view" data-cv-preview-view hidden>
          <div class="cv-cols" data-cv-cols aria-label="${esc(zh ? '列与推断类型' : 'Columns and inferred types')}"></div>
          <div class="cv-table-wrap" data-cv-table-wrap>
            <table class="cv-table" data-cv-table></table>
            <div class="tw-empty tw-empty-inline" data-cv-table-empty>${zh ? '没有可预览的行' : 'No rows to preview'}</div>
          </div>
        </div>
      </div>
    </section>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-cv-status><span class="tw-dot" aria-hidden="true"></span><span data-cv-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-cv-stats></div>
    <span class="tw-local">${zh ? '仅本地处理' : 'Local only'}</span>
  </div>
</div>`;
}

function subnetMarkup(zh) {
  const presets = [
    ['192.168.1.0/24', '192.168.1.0/24'],
    ['10.0.0.0/8', '10.0.0.0/8'],
    ['172.16.0.0/12', '172.16.0.0/12'],
    ['192.168.1.128/25', '192.168.1.128/25'],
    ['203.0.113.0/24', '203.0.113.0/24'],
    ['198.51.100.64/26', '198.51.100.64/26'],
    ['2001:db8::/32', '2001:db8::/32'],
    ['2001:db8:abcd::/48', '2001:db8:abcd::/48'],
    ['fd00::/8', 'fd00::/8'],
    ['::/0', '::/0'],
  ];
  const options = presets.map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join('');
  const snippet = (key, label, note) => `<div class="sb-snippet"><div class="sb-snippet-head"><strong>${label}</strong><span class="tw-pane-meta">${esc(note)}</span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-sb-copy-snippet="${key}" data-track="copy">${zh ? '复制' : 'Copy'}</button></div><pre data-sb-snippet="${key}"></pre></div>`;
  return `<div class="tw-workbench sb-workbench" data-tool-root data-tool="subnet">
  <div class="tw-bar">
    <div class="tw-brand"><span class="tw-brand-mark" aria-hidden="true">IP</span><div><strong>${zh ? 'CIDR 子网计算器' : 'CIDR / Subnet Calculator'}</strong><span>${zh ? 'IPv4 · IPv6 · 子网拆分 · 归属检查' : 'IPv4 · IPv6 · split · membership'}</span></div></div>
    <div class="tw-bar-actions">
      <select class="tw-select" data-sb-preset aria-label="${esc(zh ? '选择示例网段' : 'Choose a sample network')}"><option value="">${zh ? '载入示例…' : 'Load a sample…'}</option>${options}</select>
      <button type="button" class="tw-btn tw-btn-ghost" data-sb-clear>${zh ? '清空' : 'Clear'}</button>
    </div>
  </div>
  <div class="sb-input-row">
    <label class="sb-input-wrap"><span class="sb-input-label">${zh ? 'IPv4 / IPv6 地址或 CIDR' : 'IPv4 / IPv6 address or CIDR'}</span><input class="sb-input" data-sb-input type="text" value="192.168.1.0/24" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? 'CIDR 网段' : 'CIDR block')}" placeholder="192.168.1.0/24"></label>
    <button type="button" class="tw-btn tw-btn-primary" data-sb-copy-cidr data-track="copy">${zh ? '复制 CIDR' : 'Copy CIDR'}</button>
  </div>
  <div class="tw-alert" data-sb-alert role="alert" hidden><span class="tw-alert-icon" aria-hidden="true">!</span><span data-sb-alert-text></span></div>
  <div class="sb-summary-wrap">
    <div class="sb-summary" data-sb-summary></div>
    <div class="tw-empty tw-empty-inline" data-sb-summary-empty>${zh ? '输入 CIDR 查看网络、掩码与可用范围' : 'Enter a CIDR block to see network, mask and usable range'}</div>
  </div>
  <div class="sb-grid">
    <section class="sb-card-panel">
      <div class="sb-panel-head"><span class="tw-pane-title">${zh ? '二进制与十六进制' : 'Binary & hex'}</span><span class="tw-pane-meta">${zh ? '橙色为网络位，绿色为主机位' : 'orange = network bits, green = host bits'}</span></div>
      <div class="sb-panel-body"><div data-sb-binary></div><div class="tw-empty tw-empty-inline" data-sb-binary-empty>${zh ? '有效 CIDR 会显示 32 / 128 位拆分' : 'A valid CIDR shows the 32 / 128-bit breakdown'}</div></div>
    </section>
    <section class="sb-card-panel">
      <div class="sb-panel-head"><span class="tw-pane-title">${zh ? '子网拆分预览' : 'Subnet split preview'}</span><span class="sb-split-meta" data-sb-split-meta></span><span class="tw-spacer"></span><button type="button" class="tw-mini-btn" data-sb-split-copy data-track="copy" disabled>${zh ? '复制列表' : 'Copy list'}</button></div>
      <div class="sb-panel-body">
        <div class="sb-split-controls"><label>${zh ? '新前缀长度 /' : 'New prefix /'}<input class="sb-prefix-input" data-sb-split-prefix type="number" inputmode="numeric" min="0" max="32" value="25" aria-label="${esc(zh ? '拆分后的新前缀长度' : 'New prefix length')}"></label></div>
        <p class="sb-split-error" data-sb-split-error role="alert"></p>
        <ol class="sb-split-list" data-sb-split-list></ol>
        <div class="tw-empty tw-empty-inline" data-sb-split-empty>${zh ? '拆分后的子网会显示在这里' : 'Split subnets appear here'}</div>
      </div>
    </section>
  </div>
  <div class="sb-grid">
    <section class="sb-card-panel">
      <div class="sb-panel-head"><span class="tw-pane-title">${zh ? '检查 IP 是否在该网段' : 'Check IP membership'}</span></div>
      <div class="sb-panel-body">
        <div class="sb-check-row"><input class="sb-check-input" data-sb-check-ip type="text" inputmode="decimal" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="${esc(zh ? '要检查的 IP 地址' : 'IP address to check')}" placeholder="192.168.1.42"><span class="tw-pane-meta">${zh ? '单个 IP，不带 / 前缀' : 'single IP, no / prefix'}</span></div>
        <div class="sb-check-result is-muted" data-sb-check-result role="status"></div>
      </div>
    </section>
    <section class="sb-card-panel">
      <div class="sb-panel-head"><span class="tw-pane-title">${zh ? '可复制的配置片段' : 'Copy-ready snippets'}</span></div>
      <div class="sb-panel-body">
        <div class="sb-snippets">
          ${snippet('nginx', 'nginx', zh ? 'allow 条目' : 'allow entry')}
          ${snippet('iptables', zh ? 'iptables / ip6tables' : 'iptables / ip6tables', zh ? '放行来源' : 'allow source')}
          ${snippet('cloud', zh ? '云防火墙字段' : 'Cloud firewall fields', zh ? '通用规则字段' : 'generic rule fields')}
        </div>
      </div>
    </section>
  </div>
  <div class="tw-statusbar">
    <div class="tw-status" data-sb-status><span class="tw-dot" aria-hidden="true"></span><span data-sb-status-text>${zh ? '就绪' : 'Ready'}</span></div>
    <div class="tw-stats" data-sb-stats></div>
    <span class="tw-local">${zh ? '仅本地计算' : 'Local only'}</span>
  </div>
</div>`;
}

const MARKUP = {
  'json-formatter': jsonMarkup,
  'regex-tester': regexMarkup,
  'jwt-decoder': jwtMarkup,
  'base64-encoder': base64Markup,
  'diff-checker': diffMarkup,
  'cron-generator': cronMarkup,
  'csv-to-json': csvMarkup,
  'subnet-calculator': subnetMarkup,
};

function getToolCopy(slug, lang) {
  const base = TOOLS[slug];
  if (!base) return null;
  return lang === 'zh' && TOOLS_ZH[slug] ? { ...base, ...TOOLS_ZH[slug] } : base;
}

function renderRelated(slug, lang) {
  return TOOL_LIST
    .filter((tool) => tool.slug !== slug)
    .map((tool) => `<a href="/tools/${tool.slug}">${lang === 'zh' ? tool.nameZh : tool.name}</a>`)
    .join('\n      ');
}

function renderToolsIndex(request, viewer, lang) {
  const langKey = lang === 'zh' ? 'zh' : 'en';
  const copy = INDEX_COPY[langKey];
  const altLang = langKey === 'zh' ? 'en' : 'zh';
  const nav = renderNav(
    langKey,
    '/tools',
    `<a class="lang-switch" href="/tools?lang=${altLang}">${altLang === 'zh' ? '中文' : 'EN'}</a>${accountActionHtml(I18N[langKey], viewer)}`
  );
  const cards = TOOL_LIST.map((tool, index) => `<a class="tool-card" href="/tools/${tool.slug}">
    <div class="tool-card-top"><span class="tool-card-kicker">${langKey === 'zh' ? tool.kickerZh : tool.kicker}</span><span class="tool-card-index">0${index + 1}</span></div>
    <h2>${langKey === 'zh' ? tool.nameZh : tool.name}</h2>
    <p>${langKey === 'zh' ? tool.descZh : tool.desc}</p>
    <ul class="tool-card-features">${(langKey === 'zh' ? tool.featuresZh : tool.features).map((feature) => `<li><span class="tool-card-check" aria-hidden="true">✓</span><span>${feature}</span></li>`).join('')}</ul>
    <span class="tool-card-cta">${copy.cta}</span>
  </a>`).join('\n  ');
  const trust = copy.trust.map((item) => `<span>${item}</span>`).join('');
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
      hasPart: TOOL_LIST.map((tool) => ({
        '@type': 'WebApplication',
        name: langKey === 'zh' ? tool.nameZh : tool.name,
        url: `${BASE_URL}/tools/${tool.slug}`,
        applicationCategory: 'DeveloperApplication',
      })),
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
    <div class="tools-trust">${trust}</div>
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
  const zh = lang === 'zh';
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
    <p class="tools-kicker">${zh ? '免费浏览器工作台' : 'Free browser workbench'}</p>
    <h1 class="tools-title">${tool.h1}</h1>
    <p class="tools-lead">${tool.lead}</p>
  </header>
  ${MARKUP[slug](zh)}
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
    scripts: [TOOLS_CLIENT_SCRIPT],
  });
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300, stale-while-revalidate=600', Vary: 'Accept-Language, Cookie' },
  });
}

export const TOOL_SLUGS = Object.keys(TOOLS);
