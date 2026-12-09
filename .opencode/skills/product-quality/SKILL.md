---
name: product-quality
description: Use before changing an Oh My Share user-facing surface, before a PR, or after a bug/rework loop. Enforces user-job definition, change boundary, acceptance checks, cleanup and post-deploy verification.
---

# Product quality gate

Read `docs/quality-gates.md` before touching a user-facing surface.

Minimum workflow:

1. State the user job and success condition.
2. State what will be removed or replaced, not only what will be added.
3. Write acceptance checks before coding: desktop 1440px, mobile 390px, loading/error/empty, keyboard, copy.
4. Remove superseded UI, CSS, i18n keys and dead modules in the same change.
5. Run `npm test` and `npm run build`.
6. Deploy from a clean, committed tree; verify the live page and a guardrail route.
7. If there was rework, append the root cause and rule to `docs/quality-gates.md`.

Do not treat passing tests as product acceptance. Do not use crawler/badge requests as human traffic. Do not reintroduce hidden paid or legacy UI just to avoid deleting it.
