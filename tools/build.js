#!/usr/bin/env node
// Static page generator: renders every page from src/locales/*.json.
// English text is written into the HTML (works without JavaScript);
// js/i18n.js swaps in Kazakh / Russian at runtime.
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const LANGS = ["kk", "ru", "en"];
const REPO = "https://github.com/AzamatZhambayev/personal-website-tsis01";
const UMS = "https://github.com/AzamatZhambayev/BIS-University-Management-System-main";
const PROFILE = "https://github.com/AzamatZhambayev";

const locales = {};
for (const l of LANGS) {
  locales[l] = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "locales", l + ".json"), "utf8"));
}
const en = locales.en;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const t = (k) => {
  if (!(k in en)) throw new Error("Missing English key: " + k);
  return esc(en[k]);
};
const i = (k) => `data-i18n="${k}">${t(k)}`; // attribute + content helper

const NAV = [
  ["home", "index.html"],
  ["education", "education.html"],
  ["activities", "activities.html"],
  ["projects", "projects.html"],
  ["contact", "contact.html"],
];

// The 404 page can be served for URLs of any depth (/a/b/c), so it must use root-absolute paths.
const absolutize = (h) => h.replace(/(href|src)="(?!https?:|#|\/|mailto:)([^"]+)"/g, '$1="/$2"');

function layout(page, file, main) {
  const out = layoutRaw(page, file, main);
  return page === "notfound" ? absolutize(out) : out;
}

function layoutRaw(page, file, main) {
  const nav = NAV.map(([id, href]) => {
    const cur = id === page ? ' aria-current="page"' : "";
    return `<li><a href="${href}"${cur} data-i18n="nav.${id}">${t("nav." + id)}</a></li>`;
  }).join("\n          ");
  const langs = [["kk", "Қазақша"], ["ru", "Русский"], ["en", "English"]]
    .map(([c, n]) => `<button type="button" class="lang-btn" data-lang="${c}" lang="${c}" aria-pressed="${c === "en"}">${n}</button>`)
    .join("\n          ");
  const metaKey = page === "notfound" ? "notfound" : page;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t("meta." + metaKey + ".title")}</title>
  <meta name="description" content="${t("meta." + metaKey + ".desc")}">
  <meta name="color-scheme" content="light dark">
  <meta property="og:title" content="${t("meta." + metaKey + ".title")}">
  <meta property="og:description" content="${t("meta." + metaKey + ".desc")}">
  <meta property="og:type" content="website">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="css/style.css">
</head>
<body data-page="${page}">
  <a class="skip" href="#main" data-i18n="skip">${t("skip")}</a>
  <header class="site-header">
    <div class="wrap header-row">
      <a class="brand" href="index.html" data-i18n="site.name">${t("site.name")}</a>
      <nav aria-label="${t("nav.label")}" data-i18n-attr="aria-label:nav.label">
        <ul class="nav">
          ${nav}
        </ul>
      </nav>
      <div class="lang" role="group" aria-label="${t("lang.label")}" data-i18n-attr="aria-label:lang.label">
          ${langs}
      </div>
    </div>
  </header>
  <main id="main" class="wrap" tabindex="-1">
${main}
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <p ${i("footer.text")}</p>
      <p><a href="contact.html#privacy" ${i("footer.privacy")}</a> · <a href="${REPO}" rel="noopener">GitHub</a></p>
    </div>
  </footer>
  <noscript><p class="wrap" lang="kk">${esc(locales.kk["noscript.text"])}</p><p class="wrap" lang="ru">${esc(locales.ru["noscript.text"])}</p><p class="wrap" lang="en">${t("noscript.text")}</p></noscript>
  <script src="js/locales.js"></script>
  <script src="js/i18n.js"></script>
</body>
</html>
`;
}

const pages = {
  "index.html": ["home", `    <section class="hero">
      <p class="eyebrow" ${i("home.hello")}</p>
      <h1 ${i("site.name")}</h1>
      <p class="lead" ${i("home.role")}</p>
      <p ${i("home.intro")}</p>
      <p class="cta">
        <a class="btn" href="projects.html" ${i("home.cta.projects")}</a>
        <a class="btn btn-ghost" href="contact.html" ${i("home.cta.contact")}</a>
      </p>
    </section>
    <section class="cards" aria-label="${t("nav.label")}">
      <article class="card"><h2 ${i("home.card1.title")}</h2><p ${i("home.card1.text")}</p><a href="education.html" data-i18n="nav.education">${t("nav.education")}</a></article>
      <article class="card"><h2 ${i("home.card2.title")}</h2><p ${i("home.card2.text")}</p><a href="activities.html" data-i18n="nav.activities">${t("nav.activities")}</a></article>
      <article class="card"><h2 ${i("home.card3.title")}</h2><p ${i("home.card3.text")}</p><a href="projects.html" data-i18n="nav.projects">${t("nav.projects")}</a></article>
    </section>
    <section class="panel">
      <h2 ${i("home.about.title")}</h2>
      <p ${i("home.about.text")}</p>
    </section>`],

  "education.html": ["education", `    <h1 ${i("edu.title")}</h1>
    <p class="lead" ${i("edu.intro")}</p>
    <section class="panel">
      <h2 ${i("edu.kbtu.title")}</h2>
      <ul class="plain">
        <li ${i("edu.kbtu.major")}</li>
        <li ${i("edu.kbtu.status")}</li>
      </ul>
    </section>
    <section class="panel">
      <h2 ${i("edu.school.title")}</h2>
      <p ${i("edu.school.text")}</p>
    </section>
    <section class="panel">
      <h2 ${i("edu.subjects.title")}</h2>
      <ul>
        <li ${i("edu.subjects.1")}</li>
        <li ${i("edu.subjects.2")}</li>
        <li ${i("edu.subjects.3")}</li>
      </ul>
    </section>`],

  "activities.html": ["activities", `    <h1 ${i("act.title")}</h1>
    <p class="lead" ${i("act.intro")}</p>
    <section class="panel"><h2 ${i("act.interests.title")}</h2><p ${i("act.interests.text")}</p></section>
    <section class="panel"><h2 ${i("act.ach.title")}</h2><p ${i("act.ach.text")}</p></section>
    <section class="panel"><h2 ${i("act.extra.title")}</h2><p ${i("act.extra.text")}</p></section>`],

  "projects.html": ["projects", `    <h1 ${i("proj.title")}</h1>
    <p class="lead" ${i("proj.intro")}</p>
    <section class="cards two">
      <article class="card">
        <h2 ${i("proj.ums.title")}</h2>
        <p ${i("proj.ums.text")}</p>
        <a href="${UMS}" rel="noopener" ${i("proj.ums.link")}</a>
      </article>
      <article class="card">
        <h2 ${i("proj.site.title")}</h2>
        <p ${i("proj.site.text")}</p>
        <a href="${REPO}" rel="noopener" ${i("proj.site.link")}</a>
      </article>
    </section>`],

  "contact.html": ["contact", `    <h1 ${i("contact.title")}</h1>
    <section class="panel"><h2 ${i("plans.title")}</h2><p ${i("plans.text")}</p></section>
    <section class="panel">
      <h2 ${i("contact.heading")}</h2>
      <p ${i("contact.text")}</p>
      <p><a class="btn" href="${PROFILE}" rel="noopener" ${i("contact.link")}</a></p>
    </section>
    <section class="panel" id="privacy">
      <h2 ${i("privacy.title")}</h2>
      <p ${i("privacy.text")}</p>
    </section>`],

  "404.html": ["notfound", `    <section class="hero">
      <h1 ${i("nf.title")}</h1>
      <p ${i("nf.text")}</p>
      <p><a class="btn" href="index.html" ${i("nf.link")}</a></p>
    </section>`],
};

for (const [file, [page, main]] of Object.entries(pages)) {
  fs.writeFileSync(path.join(ROOT, file), layout(page, file, main));
}

fs.writeFileSync(path.join(ROOT, ".htaccess"), "ErrorDocument 404 /404.html\n");

const js = "/* GENERATED by tools/build.js from src/locales/*.json - do not edit by hand. */\n" +
  "window.I18N = " + JSON.stringify(locales, null, 1) + ";\n";
fs.writeFileSync(path.join(ROOT, "js", "locales.js"), js);
console.log("Built " + Object.keys(pages).length + " pages and js/locales.js");
