# Quality gates

This is the short version of the project's product and engineering rules. It exists because a passing test suite is not the same thing as a solved user problem.

## 1. Define the user job first

Before writing code, state:

- Who is the user?
- What job are they trying to finish?
- What does success look like in one sentence?
- What existing surface or code will this replace?

If the answer is "make the page look better", that is not a job. Rewrite it as an outcome, for example: "a first-time visitor can paste HTML and copy a working link without reading a feature explanation."

## 2. Set the change boundary

Every change names:

- **Add:** the new surface or behavior.
- **Keep:** what must not regress.
- **Remove:** the old UI, copy, CSS, i18n keys, assets, or module it replaces.
- **Measure:** one metric or explicit manual check.

A change that only adds is incomplete. Removing the superseded path is part of the definition of done.

## 3. Acceptance before implementation

Write acceptance checks before coding:

- Desktop screenshot at 1440px.
- Mobile screenshot at 390px.
- Keyboard and focus states for interactive controls.
- Empty, loading, error and expired states where relevant.
- No stale product claims in README, docs or i18n.
- No new generated or dead files left untracked.

## 4. Review the second-order effects

Ask:

- Which other page or module imports this?
- Which analytics event or traffic source changes?
- Which user segment loses a path?
- Does the deploy command include uncommitted working-tree changes?

If a change removes a feature, keep the data/API compatible when real users still own that data, but remove the production UI. Do not leave hidden "just in case" UI in the bundle.

## 5. Deploy from a known tree

- Commit intended files only.
- Run `npm test` and `npm run build`.
- Deploy the committed tree, not a dirty working directory.
- After deploy, verify the live page and one guardrail route.
- Record the commit and deployment version in the handoff.

## 6. After the change

If there was a bug or a rework loop, add one line to this document or to the affected feature doc:

- What was the symptom?
- What was the root cause?
- What rule prevents it next time?

## Current product guardrails

- Primary job: anonymous HTML publish and share.
- Secondary jobs: creator workspace and AI-agent publishing.
- Do not reintroduce paid/encryption upsell on growth surfaces.
- Do not auto-hide reported content; queue it for human review.
- Never claim traffic from badge requests, crawler HTML, or raw Cloudflare requests as human growth.
- Templates are AI-prompt starters, not a "design something yourself" editor flow.

## Tool rework record

- Symptom: the first `/tools` release shipped nine thin textarea-and-button pages; the user rejected them as backward and not worth returning to.
- Root cause: page count was treated as progress, and tool acceptance stopped at "page returns 200 and function works on the sample" instead of benchmarking workflow depth, feedback, error recovery, keyboard/mobile use and trust.
- Rule: every `/tools` workbench must meet `docs/tools-standards.md` (one complete job, live recoverable errors, workflow depth, safety limits, local-first copy, keyboard/mobile verification). Retire weak tools with 301s to `/tools`; never pad the hub with commodity wrappers.
- Daily tools come from `docs/tool-ideas.json` only after research + pain-point analysis + solution design; select 1–3 researched ideas (score >= 75) via `npm run tools:daily`, ship to `docs/tools-standards.md`, then inspect `npm run tools:metrics` or `/admin#tools` and review at D+3/D+7/D+30. Never add a tool just to hit a daily count.
- Tool verification catch (2026-12-17): invalid CIDR input showed an error status while the alert stayed hidden, and CSV conversion reported JSON syntax errors at column 1. Root cause: the invalid-state reset called the alert-hiding helper after setting the error, and `JSON.parse` messages do not always carry a position. Rule: error-state resets must not clear the error they just set, and parse errors need a deterministic locator covered by unit tests before shipping.
