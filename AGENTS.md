# AGENTS.md – instructions for AI coding agents

## Scope
Static personal website for a KBTU student, in Kazakh (`kk`), Russian (`ru`) and English (`en`).
No backend, no accounts, no analytics, no external requests (fonts, CDNs, trackers).

## Commands
- `npm run build` – regenerate `*.html` and `js/locales.js` (never edit those by hand).
- `npm test` – build and run all checks in `tests/run.js`. Must be 100 % green before commit.
- `npm run serve` – local preview on port 8080.

## Conventions
- All user-visible text lives in `src/locales/*.json`. Every key must exist in all three files.
- Page structure lives in `tools/build.js`; runtime language switching in `js/i18n.js`.
- Mark every translatable element with `data-i18n="key"`; attributes via `data-i18n-attr="attr:key"`.
- Semantic HTML, one `<h1>` per page, skip link, `aria-current` on the active nav item.
- Plain ES5-compatible JS (no build step), CSS custom properties, no frameworks.
- Commit messages: short imperative English (`Add ...`, `Fix ...`).

## Content rules (privacy and truthfulness)
- Never invent facts about the owner. Unknown facts stay as `[TODO: ...]` placeholders.
- Never publish phone, home address, ID numbers, grades, documents or private photos.
- Contact is via the GitHub profile only.

## Acceptance criteria
See `docs/01_Report.md` (AC-01 … AC-12). Short form: opens over HTTPS, kk/ru/en complete,
language switch on every page, works on mobile, accessible navigation, no broken links, no secrets.
