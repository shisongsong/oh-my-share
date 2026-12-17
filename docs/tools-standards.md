# Browser tool standards

Scope: anything listed under `/tools`. This is the bar a tool must clear before it ships; a page that only wraps a textarea and a button does not qualify.

## What benchmark tools do better

Research snapshot (December 2026) from comparisons and product pages for regex101/RegExr, jwt.io and open JWT inspectors, JSON formatters/JSON Editor Online, and Base64 toolboxes:

- They win on **speed and feedback**: live validation, exact engine errors, inline highlighting, no "click to find out" loop.
- They win on **depth for one job**: capture groups and replace previews for regex; tree views and error positions for JSON; claims tables and real signature checks for JWT; files, images and data URIs for Base64.
- They win on **trust**: browser-local processing stated plainly, no signup wall, no ads or upsells in the work surface.
- They win on **repeat use**: keyboard shortcuts, paste/upload/download, drag-and-drop, sensible defaults and samples, mobile layouts, clear empty/error states.
- They lose points when they are vague ("Invalid input"), freeze on pathological regex/JSON, hide safety caveats, or require a network round-trip for something a browser can do locally.

## Product bar for `/tools`

A tool ships only if all of these are true:

1. **One real job, finished end to end.** The workbench supports the whole workflow (input, transform, inspect, copy/export), not just the first step.
2. **Live feedback with recoverable errors.** Output updates as you type or with an explicit one-action run; invalid input explains where and why, and offers a way back (jump to line, exact regex message, naming the bad Base64 character).
3. **Depth beyond the commodity version.** At least two of: structured inspection (tree/claims/groups), secondary workflow (replace, file decode, signature verification), file/drag-drop input, export/download, presets/reference.
4. **Safety limits with honest copy.** Freeze-prone work is isolated or bounded (Web Worker + 1s timeout for regex; 8 MB input guard and 5,000-node tree cap for JSON; 20 MB file cap for Base64). Limits are stated on the page.
5. **Local-first privacy.** Inputs, tokens and keys are processed in the tab and never stored or sent. Security tools say what they do not prove (decoding != verification; Base64 != encryption; browser JSON parser precision caveats).
6. **Keyboard and clipboard complete.** Copy buttons work with focus states and fallback; desktop and mobile layouts at 1440px and 390px; visible focus rings; reduced-motion respected.
7. **Tested like a product, not a landing page.** Build, tests, live page checks, and browser interaction checks for happy path, errors, empty state, keyboard and mobile before deploy.
8. **No filler to pad the hub.** A weak tool that cannot meet the bar is retired with a 301 to `/tools` instead of being kept for page count.

## Current flagship set

- JSON Workbench — validation, exact line/column recovery, tree/filter, transforms, upload/drop, shortcuts.
- Regex Workbench — live JS regex matching, highlighted text, numbered/named groups, replace preview, reference, JS snippet, worker timeout.
- JWT Inspector — decode, claims/time checks, local HS/RS/PS/ES verification with secret encodings, PEM/JWK/JWKS, security warnings.
- Base64 Studio — text encode/decode, files/images, Data URI preview/copy, URL-safe and wrapping, binary decode-to-file.
- Diff Checker — live side-by-side/unified diff, word-level highlights, ignore rules, file upload/drop and patch export.
- Cron Workbench — 5-field validation/explanation, presets, next 8 runs in local time/UTC, OR-rule warning.
- CSV ↔ JSON Studio — RFC 4180 parse, delimiter detection, conservative type decisions with click-to-force text, preview table, nested dotted keys and reverse JSON/JSON Lines → CSV.
- CIDR / Subnet Calculator — IPv4/IPv6 BigInt math, network/mask/range/binary breakdown, subnet split preview, membership check and config snippets.

## Operating cadence

Ideas are researched, scored and queued in `docs/tool-ideas.json`; the daily loop and optimization thresholds are in `docs/tool-ideas.md`. Metrics are anonymous per-tool counters (`tool_events`) plus browser-shaped page views; the admin dashboard and `npm run tools:metrics` show visits, bot hits, uses, copies, downloads, verifies, uploads and uses/visits.
