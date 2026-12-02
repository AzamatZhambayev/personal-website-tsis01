# Personal website – KBTU Software Engineering TSIS #01

Static, multilingual (Kazakh / Russian / English), responsive and accessible personal website,
built through a documented vibe-coding workflow (AI assistant + human review).

## Quick start

```bash
npm run build   # regenerate HTML pages and js/locales.js from src/locales/*.json
npm test        # build + 19 automated checks
npm run serve   # preview at http://localhost:8080
```

Requires only Node.js 18+. No dependencies, no bundler.

## Structure

| Path | Purpose |
|---|---|
| `src/locales/{kk,ru,en}.json` | **Single source of all text.** Edit your personal facts here. |
| `tools/build.js` | Generates the six HTML pages and `js/locales.js` |
| `js/i18n.js` | Language switcher (URL `?lang=`, localStorage, browser language, English fallback) |
| `css/style.css` | Responsive, light/dark, reduced-motion styles |
| `tests/run.js` | Automated checks T01–T17 (19 test cases) |
| `docs/` | Report, diagrams (Mermaid), wireframes, AI evidence, demo info |

## Verify the personal content

The personal sections (previous school, extra subjects, interests, achievements, extracurriculars, plans)
were drafted generically by the AI assistant at the author's request. **Read every sentence in
`src/locales/*.json` and change anything that is not true.** Use `[TODO: ...]` for facts you do not want
to publish yet: `npm test` (T17) reports how many remain. Then run `npm run build`.

## Deploy to InfinityFree

1. Create a free InfinityFree account and a free subdomain (do not buy anything).
2. Upload the contents of this repo (`*.html`, `css/`, `js/`, `assets/`, `.htaccess`) to `htdocs/` via File Manager or FTP.
   `src/`, `tools/`, `tests/`, `docs/` are not needed on the server.
3. Open the HTTPS URL and check every page in all three languages on desktop and mobile.
4. Tag the release: `git tag v1.0.0 && git push --tags`.

## Privacy

No accounts, forms, cookies or tracking. Only the chosen language is stored in the visitor's browser.
No phone, address, grades or documents are published.

## License

MIT, see `LICENSE`. No third-party code, fonts or images are used (system font stack, own SVG favicon).
