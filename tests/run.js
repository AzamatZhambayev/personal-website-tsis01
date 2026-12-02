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

test("T07", "Local links, scripts, styles and icons resolve to existing files", () => {
  let n = 0;
  PAGES.forEach((p) => {
    for (const m of html[p].matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) {
      n++;
      assert(fs.existsSync(path.join(ROOT, m[1])), p + ": broken reference " + m[1]);
    }
  });
  return n + " references";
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

test("T11", "Skip link, <main>, <nav aria-label> and aria-current navigation exist", () => {
  PAGES.forEach((p) => {
    const h = html[p];
    assert(h.includes('class="skip"') && h.includes('id="main"'), p + ": skip link / main");
    assert(/<nav aria-label="[^"]+"/.test(h), p + ": nav label");
  });
  ["index.html", "education.html", "activities.html", "projects.html", "contact.html"].forEach((p) =>
    assert(html[p].includes('aria-current="page"'), p + ": no aria-current")
  );
});

test("T12", "Kazakh uses Kazakh-specific letters and Russian uses Cyrillic", () => {
  const kkText = Object.values(loc.kk).join(" ");
  assert(/[әғқңөұүһі]/i.test(kkText), "no Kazakh-specific letters in kk");
  assert(/[а-яё]/i.test(Object.values(loc.ru).join(" ")), "no Cyrillic in ru");
  assert(!/[әғқңөұүһі]/i.test(Object.values(loc.en).join(" ")), "Cyrillic leaked into en");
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
  const files = [...PAGES, "js/i18n.js", "js/locales.js", "css/style.css"];
  files.forEach((f) => {
    const c = read(f);
    assert(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(c), f + ": e-mail address found");
    assert(!/\+?\d[\d\s()-]{9,}\d/.test(c), f + ": phone-like number found");
    assert(!/(api[_-]?key|secret|password|token)\s*[:=]/i.test(c), f + ": secret-like text found");
  });
});

test("T16", "i18n.js runtime: fallback to English and language state (simulated DOM)", () => {
  const attrs = {};
  const el = { _t: "", getAttribute: (k) => (k === "data-i18n" ? "nav.home" : null), set textContent(v) { this._t = v; }, get textContent() { return this._t; } };
  const store = {};
  const ctx = {
    window: { I18N: { en: { "nav.home": "Home", "meta.home.title": "T", "meta.home.desc": "D" }, kk: { "meta.home.title": "KT", "meta.home.desc": "KD" }, ru: {} }, location: { search: "?lang=kk" }, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => (store[k] = v) } },
    navigator: { language: "en-US" },
    URLSearchParams,
    document: {
      body: { getAttribute: () => "home" },
      documentElement: { setAttribute: (k, v) => (attrs[k] = v) },
      title: "",
      querySelector: () => null,
      querySelectorAll: (s) => (s === "[data-i18n]" ? [el] : []),
    },
  };
  vm.runInNewContext(read("js/i18n.js"), ctx);
  assert(attrs.lang === "kk", "?lang=kk not applied");
  assert(el.textContent === "Home", "missing kk key must fall back to English");
  assert(store.lang === "kk", "language not persisted");
  assert(ctx.document.title === "KT", "title not translated");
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
if (process.argv.includes("--json")) fs.writeFileSync(path.join(ROOT, "docs", "test-results.json"), JSON.stringify(results, null, 2));
process.exit(failed ? 1 : 0);
