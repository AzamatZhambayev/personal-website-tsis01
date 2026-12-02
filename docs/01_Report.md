# 01 Report – Vibe-Coded Personal Website (TSIS #01, Software Engineering)

Author: Azamat Zhambayev · Course: Software Engineering, KBTU · Vibe-coding tool: Claude Code (Anthropic) · Date: 2 December 2026

> Status legend: **Done** = produced and verified in this repository; **Pending** = must be completed by the author
> before submission (cannot be produced by an AI honestly: real people, real hosting account, real personal facts).

## 1. Requirements baseline

**Audience:** KBTU lecturers and classmates, potential employers and internship recruiters.
**User goals:** learn who the author is, read in Kazakh/Russian/English, find projects, contact safely.
**Scope:** six static pages (Home, Education, Activities, Projects, Plans & contact, 404), three languages, responsive.
**Exclusions:** accounts/login, contact forms, comments, analytics, CMS, private photos, grades.
**Constraints:** free InfinityFree hosting and subdomain only; no purchases; individual work; deadline 6 Dec 2026.
**Risks:** oversharing (R1), copyright of media (R2), wrong translations (R3), AI-fabricated claims (R4), hosting limits (R5), deadline (R6).

### Functional requirements
| ID | Requirement |
|---|---|
| FR-01 | The site shall present an introduction and a language selector on the home page. |
| FR-02 | The site shall present education: KBTU, major, previous high school. |
| FR-03 | The site shall list completed and current subjects with accurate descriptions. |
| FR-04 | The site shall present interests, achievements and extracurricular activities. |
| FR-05 | The site shall present projects with links only where safe to publish. |
| FR-06 | The site shall present future study/career plans. |
| FR-07 | The site shall offer a contact method (GitHub profile) and a privacy statement. |
| FR-08 | The site shall provide Kazakh, Russian and English versions of all content, labels and metadata. |
| FR-09 | The visitor shall be able to switch language from every main page, and the choice shall persist. |
| FR-10 | The site shall show a friendly 404 page for unknown URLs. |

### Non-functional requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Responsiveness | Pages shall be usable from 320 px to desktop widths without horizontal scrolling. |
| NFR-02 | Usability | Navigation shall be identical on every page; active page is indicated. |
| NFR-03 | Accessibility | Semantic landmarks, skip link, visible focus, alt text, `lang` attribute, sufficient contrast, reduced-motion support. |
| NFR-04 | Privacy | No phone, address, grades, documents or private identifiers; no cookies or tracking. |
| NFR-05 | Security | Served over HTTPS; no secrets in repo; no third-party scripts; no user input processed. |
| NFR-06 | Performance | No frameworks or external requests; total page weight under 100 KB. |
| NFR-07 | Maintainability | All text in `src/locales/*.json`; generated files reproducible via `npm run build`; automated tests. |

### User stories and acceptance criteria
| ID | Story | Acceptance criteria (Given / When / Then) |
|---|---|---|
| US-01 | As a visitor I want to read the site in my language. | **AC-01** Given the home page, when I click "Қазақша", then all visible text, `lang`, title and description are Kazakh. |
| US-02 | As a visitor I want my language remembered. | **AC-02** Given I chose Russian, when I open another page, then it opens in Russian. |
| US-03 | As a lecturer I want to see education and subjects. | **AC-03** Given the Education page, when it loads, then KBTU, major, school and at least two subjects are shown. |
| US-04 | As a recruiter I want to see projects. | **AC-04** Given the Projects page, when I click a project link, then the GitHub repository opens. |
| US-05 | As a mobile user I want a usable layout. | **AC-05** Given a 375 px wide screen, when I open any page, then there is no horizontal scroll and nav buttons are tappable. |
| US-06 | As a privacy-conscious owner I want no private data exposed. | **AC-06** Given any page, when the source is inspected, then it contains no phone, address, e-mail, grades or secrets. |
| US-07 | As a keyboard user I want to navigate without a mouse. | **AC-07** Given any page, when I press Tab, then the skip link appears first and every control shows a focus ring. |
| US-08 | As a visitor I want a clear message for wrong URLs. | **AC-08** Given an unknown URL, when it is requested, then the 404 page offers a link home. |
| US-09 | As a visitor I want to be sure the site is secure. | **AC-09** Given the public URL, when opened, then HTTPS is used and no mixed-content warnings occur. |
| US-10 | As a reviewer I want complete translations. | **AC-10** Given the three locale files, when compared, then they have identical keys with no empty values. |
| US-11 | As a visitor I want to contact the owner safely. | **AC-11** Given the Contact page, when I click the contact link, then the GitHub profile opens. |
| US-12 | As a reviewer I want to rebuild the site. | **AC-12** Given a clean clone, when `npm test` is run, then pages build and all checks pass. |

### Prioritised backlog and iterations (MoSCoW)
| Priority | Items |
|---|---|
| Must | FR-01…FR-03, FR-08, FR-09, NFR-01, NFR-03, NFR-04 |
| Should | FR-04…FR-07, FR-10, NFR-02, NFR-05…NFR-07 |
| Could | Dark mode (done via `prefers-color-scheme`), subtle animation (done), optional 4th language |
| Won't (this release) | Login, contact form, blog |

* **Iteration 1 – Done:** locale files, generator, six pages, language switcher, base CSS.
* **Iteration 2 – Done:** accessibility polish, dark mode and reduced motion, 17 automated checks, documentation.
* **Checkpoint log – Pending (author):** record below what the teacher asked to change after each of the five checkpoints.

| Checkpoint | Date | Teacher feedback | Change made |
|---|---|---|---|
| #01 Requirements | | | |
| #02 Design | | | |
| #03 Prototype | | | |
| #04 Quality | | | |
| #05 Launch | | | |

## 2. Content, privacy and ethics

### Content inventory (all three languages in `src/locales/*.json`)
| Item | Source / owner | Status |
|---|---|---|
| Name, role at KBTU, major "BIS" | Author, from own university data | Public |
| Education text, project descriptions, UI texts | Written by AI assistant, reviewed by author | Public |
| Previous school, extra subjects, hobbies, achievements, extracurriculars, plans | AI-drafted generic statements at the author's request; **author must verify each is true and add specifics** | Draft – verify |
| Favicon `assets/favicon.svg` | Created for this project, MIT | Public |
| Photographs, icons, certificates | None used | – |
| Phone, home address, grades, documents, e-mail | Author | **Omitted** |
| Third-party people | None mentioned | – |

Classification: **public** – name, university, major, project links; **private** – phone, address, grades, ID numbers, documents; **omitted** – everything private. Permission is required before naming or photographing anyone else (none done).

### Privacy and ethical risk assessment
| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Oversharing personal data | Medium / high | Strict public/private list; contact only via GitHub; test T15 scans for e-mail, phone-like and secret-like strings. |
| Copyright / licensing | Low / medium | No third-party images, fonts or code; own SVG; MIT licence. |
| False claims (AI-generated "achievements") | High / high | AI is instructed to leave `[TODO]` instead of inventing facts; author must fill truthfully; T17 reports remaining placeholders. |
| Bias or mistakes in generated text and translations | Medium / medium | Author reviews kk/ru/en text; neutral wording; Kazakh checked for specific letters (T12). |
| Account security (GitHub, InfinityFree) | Medium / high | Strong unique passwords, 2FA, no credentials in repo or submission. |

**Contact method:** GitHub profile link; no e-mail or phone is exposed.

## 3. Software design and UML

* Sitemap: `docs/diagrams/sitemap.mmd`
* Wireframes (desktop + mobile): `docs/wireframes.md`
* Sequence diagram (language switching): `docs/diagrams/sequence-language-switch.mmd`
* Component diagram: `docs/diagrams/component.mmd`

```mermaid
sequenceDiagram
    actor V as Visitor
    participant P as HTML page
    participant I as i18n.js
    participant S as localStorage
    V->>P: click language button
    P->>I: setLang(lang)
    I->>S: save lang
    I->>P: replace texts, lang, title, description
    V->>P: open next page
    I->>S: read lang
    I->>P: render in saved language
```

```mermaid
flowchart LR
    J["src/locales/*.json"] --> B["tools/build.js"]
    B --> H["HTML pages"]
    B --> LJ["js/locales.js"]
    H --> I["js/i18n.js"]
    LJ --> I
    I <--> Br(("Browser localStorage"))
    T["tests/run.js"] -.-> H
    T -.-> J
```

### Architecture
Multi-page static site. A Node generator renders six HTML pages from the English locale (so pages work without JS) and emits `js/locales.js`
containing all three dictionaries. Every translatable node carries `data-i18n`. `js/i18n.js` chooses the language
(URL `?lang=` → localStorage → browser language → English), rewrites text, ARIA labels, `<html lang>`, title and meta description,
and stores the choice. Navigation is a fixed `<nav>` repeated on each page with `aria-current` marking the active page.

### Design decisions and trade-offs
| # | Decision | Alternatives | Trade-off |
|---|---|---|---|
| D1 | Multi-page static HTML generated by a script | Single-page app; PHP includes | Simple hosting on InfinityFree, works without JS, good SEO; generated files are committed and must be rebuilt after edits. |
| D2 | Translations as JS dictionary loaded via `<script>` | `fetch()` of JSON files | Works from `file://` and on any host, no extra requests; all three languages ship to every visitor (≈ 20 KB). |
| D3 | Single locale source with test for key parity | Hand-edit each page | Prevents untranslated text; adds a build step. |
| D5 | Visual identity inspired by the KBTU website (navy `#001B4C`, light `#F0F4FB`, grey text `#495057`, Fira Sans with system fallback) | Own palette | Looks consistent with the university; Fira Sans is used only if installed – no external font requests, to keep the privacy promise. |
| D4 | Plain CSS and system fonts | Bootstrap / Tailwind / web fonts | Fast and no licence concerns; less ready-made components. |

### Reuse and licences
No third-party components. Node.js built-ins only (build, tests, preview server). Own favicon. Project licence: MIT.

## 4. Vibe-coded implementation
The first prompt and first usable output are stored in `docs/03_AI_Evidence.md` (exchange E1). The code was inspected:
no unused dependencies (`package.json` has none), no placeholder lorem text (only explicit `[TODO]` markers for facts only the author knows), no secrets (T15).
Repository: `README.md`, `AGENTS.md`, meaningful commits.

## 5. Three-language experience
Kazakh, Russian and English cover navigation, buttons, headings, content, `aria-label`s, page titles and meta descriptions
(T01–T05, T12). The language selector is in the header of every page (T08) and the choice persists (AC-02, T16).
`<meta charset="utf-8">` and dynamic `<html lang>` are used (T06). **Pending:** author reviews translations and checks Cyrillic/Kazakh characters on the deployed site.

## 6. Testing, security and quality

### Traceability (acceptance criterion → test → result)
Automated tests are run with `npm test`; results were produced on 2 Dec 2026 (see `docs/test-results.json`).

| AC | Test(s) | Result |
|---|---|---|
| AC-01 | T03, T05, T12, T16 (+ M01 manual) | Automated PASS; manual Pending |
| AC-02 | T16 (+ M02 manual) | Automated PASS; manual Pending |
| AC-03 | T03 (content keys present), M03 | PASS (keys) / Pending (visual) |
| AC-04 | T07, M04 (click GitHub link on deployed site) | Links resolve locally PASS; Pending (external) |
| AC-05 | T14, M05 (real phone / DevTools 375 px) | CSS PASS; manual Pending |
| AC-06 | T15 | PASS |
| AC-07 | T11, M06 (keyboard walk-through) | Landmarks PASS; manual Pending |
| AC-08 | T07 (404 page exists), M07 | PASS / Pending (deployed 404 behaviour) |
| AC-09 | M08 (deployed HTTPS check) | Pending |
| AC-10 | T01, T02, T13 | PASS |
| AC-11 | T07, M04 | PASS / Pending |
| AC-12 | T01–T17 via `npm test` | PASS (17/17) |

### Automated tests executed (17/17 passed)
T01 locale key parity · T02 no empty translations · T03 data-i18n keys exist · T04 data-i18n-attr keys exist · T05 page metadata per language ·
T06 UTF-8/lang/viewport/title/description · T07 no broken local links (72 references) · T08 language selector on all pages · T09 alt text ·
T10 one h1 per page · T11 skip link, landmarks, aria-current · T12 Kazakh/Cyrillic characters · T13 locales.js in sync ·
T14 responsive, dark scheme and reduced-motion CSS · T15 no secrets, e-mail or phone · T16 i18n.js runtime simulation ·
T17 reports remaining `[TODO]` placeholders (informational).

### Manual tests (Pending – author executes and records evidence)
| ID | Test | Expected | Result | Evidence |
|---|---|---|---|---|
| M01 | Switch kk/ru/en on each of five pages | All text changes, no mixed languages | | |
| M02 | Switch language, navigate to another page, reload | Language persists | | |
| M03 | Read Education/Activities/Projects/Contact for truth and typos | No false claims, no `[TODO]` | | |
| M04 | Click GitHub links on deployed site | Correct repositories open | | |
| M05 | Open site on a real phone and at 375 px | No horizontal scroll | | |
| M06 | Keyboard-only walk-through | Skip link first, focus visible | | |
| M07 | Open a non-existing URL on deployed site | 404 page or host default | | |
| M08 | Open HTTPS URL, check padlock and console | No mixed-content warnings | | |
| M09 | Browser compatibility: Chrome, Firefox, Edge/Safari | Same rendering | | |
| M10 | User test with at least one other person (task: find projects in Russian) | Completes unaided | | |

### Security and dependability review
* HTTPS: provided by InfinityFree for the subdomain – **verify** (M08).
* Input validation: not applicable – no forms or user input are processed.
* Secrets: none in repository (T15, `.gitignore` excludes `.env`).
* Authentication: not implemented (out of scope); no credentials required.
* Graceful failure: English text is in the HTML (works without JS); missing translation keys fall back to English; blocked `localStorage` is caught (T16).
* Backup: full source in GitHub plus local copy; deployed files can be rebuilt with `npm run build`.

### Defects and corrections
No defects were found by the automated suite on first run. Defects from manual testing: **Pending**.

## 7. Repository, AI workflow and agentic review
See `docs/03_AI_Evidence.md` (exchanges, context engineering, review log).

## 8. Deployment, launch evidence and reflection

| Item | Value |
|---|---|
| Public URL | **Pending** – see `docs/04_Demo.txt` |
| Final commit | **Pending** |
| Launch date | **Pending** (deadline 6 Dec 2026) |
| Screenshots | **Pending** |
| Hosting limitations | InfinityFree free plan: ads-free static hosting, daily hit limits, no custom-domain registration. |

### Reflection (400–600 words) – Pending
This must be written by the author in their own words after launch. Suggested outline: what changed from the first prompt to launch;
what was verified (tests T01–T17, manual M01–M10); what the AI got wrong or invented and how it was corrected;
limitations (placeholders, no server-side features); next improvement (real content, optional extra language, Lighthouse audit).
