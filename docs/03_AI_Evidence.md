# 03 AI Evidence

Tool: Claude Code (Anthropic) in the Claude desktop app. Model: Sonnet 5.5 (`claude-sonnet-5-5`). Date: 2 December 2026.

> Honesty note: the exchanges below are the real ones from the build session. Verbatim prompts are quoted.
> The complete, unabridged responses are in the exported chat transcript (export the session and attach it as `03_AI_Evidence.pdf`).
> The author must read this log and be able to explain each decision during the demonstration; do not add exchanges that did not happen.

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

### E5 – Debugging
**Prompt (agent-initiated while implementing the review fixes):** apply the edits to `tools/build.js` and rebuild.
**Problem:** `node tools/build.js` failed with `SyntaxError: Invalid or unexpected token` at line 185. The agent had written the string `"ErrorDocument 404 /404.html\n"` through a Python heredoc, which turned `\n` into a real line break inside a JavaScript string literal. An earlier PDF helper script had failed the same way (a regex lost a backslash).
**Fix:** edited the line directly with an editor tool and re-ran the build; for the PDF helper the backslash replacement was rewritten with `split(String.fromCharCode(92)).join("/")`.
**Verification:** `node tools/build.js` prints "Built 6 pages", `.htaccess` contains one line, tests 19/19.
**Lesson:** do not pass escape sequences through nested shell/Python quoting; edit the file with an editor tool and re-run.

### E6 – Refactoring
**Prompt:** apply the agentic review findings (E7) – move language persistence out of initialisation, make the 404 page path-independent, and replace the single weak i18n test by behavioural tests.
**Output used:**
* `js/i18n.js`: `apply(initialLang())` for the first render; `localStorage` is written only in `setLang`, which runs on a button click.
* `tools/build.js`: `absolutize()` rewrites all relative `href`/`src` of the 404 page to root-absolute paths; generates `.htaccess` with `ErrorDocument 404 /404.html`.
* `tests/run.js`: T16 now drives `i18n.js` against a recording DOM stub (URL parameter, stored language, browser language, unsupported language, invalid parameter, click, blocked storage, missing key); new T07b, T16b.
**Verification:** 19/19 pass. Mutation check: breaking the browser-language fallback in a copy of `i18n.js` and a relative CSS path in `404.html` made T16 and T07b fail as expected.

### E7 – Agentic review
**Prompt (to a separate read-only agent session):** "Review the static website repository against requirements AC-01..AC-12, security and privacy, accessibility, maintainability and test quality. Report at most 10 findings with file:line, failure scenario and fix. Be skeptical; only report what you verified in the code."
**Output:** 10 findings. The agent also confirmed: generated files match sources, 74 locale keys identical across languages, no XSS or secrets (all dynamic text uses `textContent`/`setAttribute`, the build escapes `& < > "`).
**My verification:** every finding was checked against the code or reproduced (404 relative paths via grep of the generated page; `overflow:hidden` and the 3 px accent outline in `css/style.css`; `safeSet` called from initialisation in `i18n.js`; header height measured from my 375 px screenshot – about 240 px of the viewport).

## Agentic code review log
| # | Finding (summary) | Decision | Reason / evidence |
|---|---|---|---|
| 2 | 404 page uses relative paths; broken at `/foo/bar` | **Accepted** | Confirmed in generated `404.html`; fixed with root-absolute paths and `.htaccess`; test T07b fails on a relative path (mutation check). |
| 3 | Focus ring #e0a526 on light background is about 1.9:1 and is clipped by `.lang{overflow:hidden}` | **Accepted** | Navy ring on light areas, white on header/hero, inset ring on language buttons, `overflow:hidden` removed. |
| 6 | Auto-detected language is saved to localStorage, conflicting with the privacy statement ("only your choice") | **Accepted** | Persistence moved into the click handler; T16 asserts nothing is stored on first visit. |
| 4, 8 | Runtime test too thin; T11/T12/T15/T07 weaker than named | **Accepted** | T16/T16b rewritten; `aria-current` must be on the matching page; no Cyrillic in English; locale JSON scanned for secrets; `rel=noopener` and `#privacy` checked. T09 stays (no images exist yet, it guards future images). |
| 7, 9 | Noscript text hard-coded in English; test-results.json has no timestamp | **Accepted** | Noscript message now comes from the locale files in all three languages; JSON stores timestamp, base commit and totals. |
| 10a | Sticky header too tall on mobile | **Accepted** | Confirmed at 375 px (about 240 px); header is static below 600 px. |
| 1 | Unverified personal claims are published; restore `[TODO]` markers | **Corrected** | The fix was not applied literally: the author explicitly asked the assistant to write the personal sections. The drafts are limited to generic statements supported by the author's own repositories; report and README now say the author must verify them, and the school sentence is flagged. T17 still counts `[TODO` markers for later edits. |
| 5 | `?lang=` is not carried to links, so blocked storage loses the choice | **Rejected (documented limitation)** | Rewriting every internal link for a rare strict-privacy case adds complexity; documented in the report. T16 verifies that blocked storage does not break rendering. |
| 10b | Add `og:url`, `og:image`, canonical, `theme-color` | **Rejected** | Cosmetic; no final canonical domain or image yet. Revisit after the final URL is known. |

## Self-evaluation
The AI saved most of the effort on structure, translations and test scaffolding. It must not be trusted for personal facts, Kazakh wording
or hosting steps; those were left as explicit placeholders or manual tests.
