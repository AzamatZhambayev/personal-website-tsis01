# 03 AI Evidence

Tool: Claude Code (Anthropic) in the Claude desktop app. Model: Sonnet 5.5 (`claude-sonnet-5-5`). Date: 2 December 2026.

> Honesty note: the exchanges below are the real ones from the build session. Verbatim prompts are quoted.
> The complete, unabridged responses are in the exported chat transcript (export the session and attach it as `03_AI_Evidence.pdf`).
> Categories still missing (marked **TODO**) must be done and recorded by the author before submission; do not fabricate them.

## Context engineering
Instead of a vague "make me a website", the agent was given: the full assignment slides (TSIS #01) as requirements, the target host (InfinityFree, static only),
the chosen stack (plain HTML/CSS/JS), the repo name, privacy rules (no phone/address/grades) and the rule "never invent personal facts".
The repository carries `AGENTS.md` (scope, commands, conventions, acceptance criteria) and a repository map in `README.md` so later sessions start with full context.

## Exchanges

### E1 – Planning (first prompt and first usable output)
**Prompt (verbatim, translated from Russian only for the marked part):**
`@Lesson 14 - Software Engineering - TSIS 01.pptx  Что нужно сделать?`
**Output used:** a structured summary of the assignment, deadline, eight tasks and the four files to submit, plus questions about stack and content.
**Problems found:** none. **Verification:** summary compared against the slides' text extracted from the .pptx.

### E2 – Planning (decision on scope)
**Prompt (verbatim):** `Сделай сайт по требованиям ,залей его в гитхаб создав новый репрезитори, репорты и тд`
**Agent questions and my answers:** content → "Сам сделай все только залей его в новый репрезитори"; stack → plain HTML/CSS/JS; repo → public `personal-website-tsis01`.
**Output used:** architecture (static multi-page, locale JSON → generator, JS dictionary switching).
**Problems found:** the agent could not know my school, hobbies, achievements or plans; it was decided to use `[TODO]` placeholders instead of fabricated facts.
**Verification:** `npm test` T17 reports the placeholders.

### E3 – Implementation
**Prompt:** continuation of E2 ("do everything yourself").
**Output used:** `src/locales/*.json`, `tools/build.js`, `js/i18n.js`, `css/style.css`, `tools/serve.js`, `tests/run.js`.
**Problems found:** Kazakh translation quality needs human review (AI-written). **Changes made:** none yet. **Verification:** T01–T05, T12.

### E4 – Testing
**Prompt:** (agent-initiated step of the same task) run the build and test suite.
**Output used:** 17/17 passing; results stored in `docs/test-results.json`.
**Problems found:** none on first run; a limitation is that the preview pane could not execute scripts (static snapshot), so visual layout still needs the manual tests M01–M10.
**Verification:** command output `17/17 passed`.

### E5 – Debugging – TODO (author)
Record one real bug found in manual testing (for example a wrong translation or layout break), the prompt you gave and the fix.

### E6 – Refactoring – TODO (author)
Record one refactoring exchange (for example moving duplicated nav markup into the generator, which is already how it is built, or extracting colours to CSS variables) with before/after evidence.

### E7 – Review – see below

## Agentic code review – TODO (author)
Ask a fresh agent session: "Review this repository against `docs/01_Report.md` requirements, security, accessibility and maintainability."
Verify every finding yourself, then record here at least:
* 3 accepted suggestions (with evidence of the change),
* 1 corrected suggestion (what the agent got wrong and your correction),
* 1 rejected suggestion (with your reason and evidence).

| # | Finding | Decision | Reason / evidence |
|---|---|---|---|
| 1 | | Accepted | |
| 2 | | Accepted | |
| 3 | | Accepted | |
| 4 | | Corrected | |
| 5 | | Rejected | |

## Self-evaluation
The AI saved most of the effort on structure, translations and test scaffolding. It must not be trusted for personal facts, Kazakh wording
or hosting steps; those were left as explicit placeholders or manual tests.
