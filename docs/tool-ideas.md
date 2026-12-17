# Tool idea library and daily operating system

Source of truth for scoring and status: [`docs/tool-ideas.json`](./tool-ideas.json). This file explains the rules; `scripts/tool-daily.js` reads the JSON and prints today's selection.

## How an idea gets in

An idea enters the library only after research and pain-point analysis. Each entry records:

- **Target user and job** (what they are trying to finish)
- **Evidence and pain points** from current tools (with sources and date)
- **Solution design** — the specific workflow, not "make a nicer page"
- **Differentiation** — why a user would choose and return to ours
- **Metrics** — which events prove use vs mere page views
- **Risks/limits** — what the tool will not do or where data may be approximate

## Scoring

Each criterion is scored 1–5:

| Criterion | Weight | Question |
| --- | --- | --- |
| Demand | 22% | Are people repeatedly searching for this job? |
| Pain | 20% | Are existing tools slow, unclear, paywalled, server-side or missing workflow pieces? |
| Repeat | 18% | Will someone come back to this tool? |
| Differentiation | 16% | Can we build a clearly better or more trustworthy version? |
| Feasibility | 14% | Can we ship it to `docs/tools-standards.md` in a day or a focused block? |
| Fit | 10% | Does it fit the local-first, no-signup browser workbench identity? |

`score = round((demand×0.22 + pain×0.20 + repeat×0.18 + differentiation×0.16 + feasibility×0.14 + fit×0.10) × 20)`

Ready (`researched`) ideas should normally score **≥ 75** to be selected; the owner can override.

## Daily loop

1. **Morning — metrics first.** Run `npm run tools:metrics` (or open `/admin#tools`) for the last 7 days: visits, bot hits, uses, copies, downloads, verifies, uploads, uses/visits. Record anomalies; feed them into idea research and optimization.
2. **Research / promote.** Spend a bounded block adding or updating ideas: evidence, pain points, solution design, scores, sources. No un-researched idea may jump straight to implementation.
3. **Select 1–3.** Run `npm run tools:daily` and pick 1–3 `researched` ideas by score and portfolio balance. If nothing is ready, research first instead of padding `/tools`.
4. **Build to standards.** Follow `docs/tools-standards.md` and `docs/quality-gates.md`: one complete workflow, live recoverable errors, depth, safety limits, local-first copy, desktop 390/1440 and keyboard checks, clean-worktree deploy.
5. **Ship and record.** Add the tool to `src/handlers/tools-content.js`, page markup, `docs/tool-ideas.json` status `shipped`, sitemap, tests, README/llms/i18n, and metrics events (`use`, `copy`, `download`, `verify`, `upload` as relevant).
6. **Optimize on a cadence.** Review each shipped tool at D+3, D+7 and D+30:
   - Low visits + high uses/visits: discovery/SEO issue → improve title/intent/internal links.
   - High visits + low uses/visits: interaction gap → simplify first step, tighten copy, add sample/default.
   - High visits + high use rate but low copy/download: output not useful → inspect workflow, add missing export/next step.
   - High error/retry signals or feedback: fix the specific failure, then add a test.

## Statuses

- `researched` — evidence + solution ready, eligible for daily selection
- `backlog` — raw candidate, needs research
- `shipped` — live and tracked
- `parked` — intentionally deferred
- `retired` — removed with 301 to `/tools`

## Current shipped set (2026-12-17)

T001 JSON Workbench · T002 Regex Workbench · T003 JWT Inspector · T004 Base64 Studio · T005 Diff Checker · T006 Cron Workbench · T007 CSV ↔ JSON Studio · T008 CIDR / Subnet Calculator

Next queue: T009 HTTP Header Inspector (needs search-demand research before building); T010 URL Inspector (researched).
