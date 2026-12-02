#!/usr/bin/env node
// Dependency-free automated checks. Run: node tests/run.js  (or npm test)
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const LANGS = ["kk", "ru", "en"];
const PAGES = ["index.html", "education.html", "activities.html", "projects.html", "contact.html", "404.html"];
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const loc = {};
LANGS.forEach((l) => (loc[l] = JSON.parse(read("src/locales/" + l + ".json"))));
const html = {};
PAGES.forEach((p) => (html[p] = read(p)));

const results = [];
function test(id, name, fn) {
  try {
    const note = fn();
    results.push({ id, name, ok: true, note: note || "" });
  } catch (e) {
    results.push({ id, name, ok: false, note: e.message });
  }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

test("T01", "Locale files contain the same keys", () => {
  const base = Object.keys(loc.en).sort().join("|");
  LANGS.forEach((l) => assert(Object.keys(loc[l]).sort().join("|") === base, l + " keys differ from en"));
  return Object.keys(loc.en).length + " keys x 3 languages";
});

test("T02", "No empty translations", () => {
  LANGS.forEach((l) => Object.entries(loc[l]).forEach(([k, v]) => assert(String(v).trim() !== "", l + ":" + k + " is empty")));
});

test("T03", "Every data-i18n key used in HTML exists in all languages", () => {
  let n = 0;
  PAGES.forEach((p) => {
    for (const m of html[p].matchAll(/data-i18n="([^"]+)"/g)) {
      n++;
      LANGS.forEach((l) => assert(m[1] in loc[l], p + ": key " + m[1] + " missing in " + l));
    }
  });
  return n + " bindings checked";
});

test("T04", "Every data-i18n-attr key exists in all languages", () => {
  PAGES.forEach((p) => {
    for (const m of html[p].matchAll(/data-i18n-attr="([^"]+)"/g)) {
      m[1].split(";").forEach((pair) => {
        const key = pair.split(":")[1];
        LANGS.forEach((l) => assert(key in loc[l], p + ": attr key " + key + " missing in " + l));
      });
    }
  });
});

test("T05", "Page title and description exist in all languages (page metadata)", () => {
  ["home", "education", "activities", "projects", "contact", "notfound"].forEach((pg) =>
    LANGS.forEach((l) => {
      assert(loc[l]["meta." + pg + ".title"], l + " title for " + pg);
      assert(loc[l]["meta." + pg + ".desc"], l + " description for " + pg);
    })
  );
});

test("T06", "Pages declare UTF-8, lang, viewport, title and description", () => {
  PAGES.forEach((p) => {
    const h = html[p];
    assert(/<meta charset="utf-8">/i.test(h), p + ": no UTF-8 meta");
    assert(/<html lang="en">/.test(h), p + ": no html lang");
    assert(/name="viewport"/.test(h), p + ": no viewport");
    assert(/<title>[^<]+<\/title>/.test(h), p + ": no title");
    assert(/name="description" content="[^"]+"/.test(h), p + ": no description");
  });
});

test("T07", "Local links resolve (incl. root-absolute), #privacy exists, external links use rel=noopener", () => {
  let n = 0;
  PAGES.forEach((p) => {
    for (const m of html[p].matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) {
      n++;
      assert(fs.existsSync(path.join(ROOT, m[1].replace(/^\//, ""))), p + ": broken reference " + m[1]);
    }
    for (const m of html[p].matchAll(/<a[^>]*href="https?:[^>]*>/g)) assert(/rel="noopener/.test(m[0]), p + ": external link without rel=noopener");
  });
  assert(html["contact.html"].includes('id="privacy"'), "contact.html has no #privacy anchor");
  return n + " references";
});

test("T07b", "404 page uses only root-absolute asset and nav paths (works at any URL depth)", () => {
  for (const m of html["404.html"].matchAll(/(?:href|src)="([^"]*)"/g)) {
    assert(/^(\/|#|https?:)/.test(m[1]), "404.html has relative reference: " + m[1]);
  }
});

test("T08", "Language switcher with kk, ru and en is present on every page", () => {
  PAGES.forEach((p) => LANGS.forEach((l) => assert(html[p].includes('data-lang="' + l + '"'), p + ": no " + l + " button")));
});

test("T09", "Every <img> has alt text", () => {
  PAGES.forEach((p) => {
    for (const m of html[p].matchAll(/<img\b[^>]*>/g)) assert(/\salt="/.test(m[0]), p + ": img without alt");
  });
});

test("T10", "Exactly one <h1> per page", () => {
  PAGES.forEach((p) => assert((html[p].match(/<h1\b/g) || []).length === 1, p + ": h1 count"));
});

test("T11", "Skip link, <main>, labelled <nav>, and aria-current on the matching nav link", () => {
  PAGES.forEach((p) => {
    const h = html[p];
    assert(h.includes('class="skip"') && h.includes('id="main"'), p + ": skip link / main");
    assert(/<nav aria-label="[^"]+"/.test(h), p + ": nav label");
  });
  ["index.html", "education.html", "activities.html", "projects.html", "contact.html"].forEach((p) => {
    const m = html[p].match(/<a href="([^"]+)" aria-current="page"/);
    assert(m && m[1] === p, p + ": aria-current is on " + (m && m[1]));
    assert((html[p].match(/aria-current="page"/g) || []).length === 1, p + ": more than one aria-current");
  });
});

test("T12", "Kazakh uses Kazakh-specific letters and Russian uses Cyrillic", () => {
  const kkText = Object.values(loc.kk).join(" ");
  assert(/[әғқңөұүһі]/i.test(kkText), "no Kazakh-specific letters in kk");
  assert(/[а-яё]/i.test(Object.values(loc.ru).join(" ")), "no Cyrillic in ru");
  assert(!/[Ѐ-ӿ]/.test(Object.values(loc.en).join(" ")), "Cyrillic leaked into en");
});

test("T13", "js/locales.js is in sync with src/locales/*.json", () => {
  const ctx = { window: {} };
  vm.runInNewContext(read("js/locales.js"), ctx);
  LANGS.forEach((l) => assert(JSON.stringify(ctx.window.I18N[l]) === JSON.stringify(loc[l]), l + " out of sync - run npm run build"));
});

test("T14", "Responsive CSS and reduced-motion support are present", () => {
  const css = read("css/style.css");
  assert(/@media \(max-width/.test(css), "no mobile media query");
  assert(/prefers-reduced-motion/.test(css), "no reduced-motion rule");
  assert(/prefers-color-scheme: dark/.test(css), "no dark scheme");
});

test("T15", "No secrets, phone numbers or e-mail addresses in published files", () => {
  const files = [...PAGES, "js/i18n.js", "js/locales.js", "css/style.css", "src/locales/en.json", "src/locales/ru.json", "src/locales/kk.json"];
  files.forEach((f) => {
    const c = read(f);
    assert(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(c), f + ": e-mail address found");
    assert(!/\+?\d[\d\s()-]{9,}\d/.test(c), f + ": phone-like number found");
    assert(!/(api[_-]?key|secret|password|token)\s*[:=]/i.test(c), f + ": secret-like text found");
  });
});

function runI18n(opts) {
  const o = Object.assign({ search: "", nav: "en-US", store: {}, blocked: false }, opts);
  const attrs = {};
  const nodes = { i18n: { _t: "", _k: "nav.home", getAttribute(k) { return k === "data-i18n" ? this._k : null; }, set textContent(v) { this._t = v; }, get textContent() { return this._t; } } };
  const meta = { desc: {}, ogt: {}, ogd: {} };
  [["desc"], ["ogt"], ["ogd"]].forEach(([k]) => { meta[k].v = ""; meta[k].setAttribute = (n, v) => (meta[k].v = v); });
  const btns = ["kk", "ru", "en"].map((l) => { const b = { l, pressed: null, handlers: [], getAttribute(k) { return k === "data-lang" ? l : null; }, setAttribute(k, v) { if (k === "aria-pressed") b.pressed = v; }, addEventListener(e, f) { b.handlers.push(f); } }; return b; });
  const I18N = {
    en: { "nav.home": "Home", "only.en": "EN", "meta.home.title": "T-en", "meta.home.desc": "D-en" },
    kk: { "nav.home": "Басты", "meta.home.title": "T-kk", "meta.home.desc": "D-kk" },
    ru: { "nav.home": "Главная", "meta.home.title": "T-ru", "meta.home.desc": "D-ru" },
  };
  const ctx = {
    window: { I18N, location: { search: o.search }, localStorage: { getItem: (k) => { if (o.blocked) throw new Error("blocked"); return o.store[k] || null; }, setItem: (k, v) => { if (o.blocked) throw new Error("blocked"); o.store[k] = v; } } },
    navigator: { language: o.nav }, URLSearchParams,
    document: {
      body: { getAttribute: () => "home" }, documentElement: { setAttribute: (k, v) => (attrs[k] = v) }, title: "",
      querySelector: (s) => (s === 'meta[name="description"]' ? meta.desc : s === 'meta[property="og:title"]' ? meta.ogt : s === 'meta[property="og:description"]' ? meta.ogd : null),
      querySelectorAll: (s) => (s === "[data-i18n]" ? [nodes.i18n] : s === ".lang-btn" ? btns : []),
    },
  };
  vm.runInNewContext(read("js/i18n.js"), ctx);
  return { attrs, nodes, meta, btns, store: o.store, doc: ctx.document };
}

test("T16", "i18n.js behaviour: URL param, storage, browser language, fallback, clicks, blocked storage", () => {
  let r = runI18n({ search: "?lang=kk" });
  assert(r.attrs.lang === "kk" && r.doc.title === "T-kk" && r.nodes.i18n.textContent === "Басты", "?lang=kk not applied");
  assert(r.meta.desc.v === "D-kk" && r.meta.ogt.v === "T-kk" && r.meta.ogd.v === "D-kk", "meta/og not translated");
  assert(!("lang" in r.store), "auto-detected language must not be persisted");
  assert(r.btns.find((b) => b.l === "kk").pressed === "true" && r.btns.find((b) => b.l === "en").pressed === "false", "aria-pressed wrong");
  r = runI18n({ store: { lang: "ru" }, nav: "en-US" });
  assert(r.attrs.lang === "ru", "stored language ignored");
  r = runI18n({ nav: "kk-KZ" });
  assert(r.attrs.lang === "kk", "browser language kk-KZ not detected");
  r = runI18n({ nav: "fr-FR" });
  assert(r.attrs.lang === "en", "unsupported browser language must fall back to en");
  r = runI18n({ search: "?lang=xx", store: { lang: "ru" } });
  assert(r.attrs.lang === "ru", "invalid ?lang must be ignored");
  r = runI18n({ nav: "ru" });
  r.btns.find((b) => b.l === "kk").handlers[0]();
  assert(r.attrs.lang === "kk" && r.store.lang === "kk" && r.doc.title === "T-kk", "button click did not switch and persist");
  r = runI18n({ blocked: true, search: "?lang=ru" });
  assert(r.attrs.lang === "ru", "blocked storage broke initial render");
  r.btns.find((b) => b.l === "kk").handlers[0]();
  assert(r.attrs.lang === "kk", "blocked storage broke click");
  r = runI18n({ search: "?lang=ru" });
  r.nodes.i18n._k = "only.en";
  r.btns.find((b) => b.l === "ru").handlers[0]();
  assert(r.nodes.i18n.textContent === "EN", "missing key must fall back to English");
});

test("T16b", "Cross-page persistence: choice made on one page is applied on the next", () => {
  const store = {};
  const first = runI18n({ store, nav: "en-US" });
  first.btns.find((b) => b.l === "ru").handlers[0]();
  const second = runI18n({ store, nav: "en-US" });
  assert(second.attrs.lang === "ru", "saved language not applied on next page");
});

test("T17", "Content placeholders ([TODO]) are reported", () => {
  const todos = [];
  LANGS.forEach((l) => Object.entries(loc[l]).forEach(([k, v]) => /\[TODO/i.test(v) && todos.push(l + ":" + k)));
  return todos.length + " placeholder strings to replace with real personal facts" + (todos.length ? " (" + [...new Set(todos.map((t) => t.split(":")[1]))].join(", ") + ")" : "");
});

let failed = 0;
console.log("\nID    Result  Test");
results.forEach((r) => {
  if (!r.ok) failed++;
  console.log(`${r.id}  ${r.ok ? "PASS  " : "FAIL  "} ${r.name}${r.note ? "  -> " + r.note : ""}`);
});
console.log(`\n${results.length - failed}/${results.length} passed`);
if (process.argv.includes("--json")) {
  let commit = "unknown";
  try { commit = require("child_process").execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim(); } catch (e) { /* not a git checkout */ }
  fs.writeFileSync(path.join(ROOT, "docs", "test-results.json"), JSON.stringify({ generatedAt: new Date().toISOString(), baseCommit: commit, passed: results.length - failed, total: results.length, results }, null, 2));
}
process.exit(failed ? 1 : 0);
