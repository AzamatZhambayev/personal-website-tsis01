/* Language switching: kk / ru / en. Depends on js/locales.js (window.I18N). */
(function () {
  "use strict";
  var SUPPORTED = ["kk", "ru", "en"];
  var DEFAULT = "en";
  var KEY = "lang";
  var dict = window.I18N || {};

  function safeGet() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function safeSet(v) {
    try { window.localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: ignore */ }
  }
  function valid(l) { return SUPPORTED.indexOf(l) !== -1; }

  function initialLang() {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (valid(q)) return q;
    var s = safeGet();
    if (valid(s)) return s;
    var nav = (navigator.language || "").slice(0, 2).toLowerCase();
    return valid(nav) ? nav : DEFAULT;
  }

  function text(lang, key) {
    var d = dict[lang] || {};
    if (key in d) return d[key];
    return (dict[DEFAULT] || {})[key] || key;
  }

  function apply(lang) {
    var page = document.body.getAttribute("data-page");
    document.documentElement.setAttribute("lang", lang);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = text(lang, el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        if (p.length === 2) el.setAttribute(p[0], text(lang, p[1]));
      });
    });

    // Page metadata
    document.title = text(lang, "meta." + page + ".title");
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", text(lang, "meta." + page + ".desc"));
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", text(lang, "meta." + page + ".title"));
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute("content", text(lang, "meta." + page + ".desc"));

    // Language buttons state
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
  }

  function setLang(lang) {
    if (!valid(lang)) lang = DEFAULT;
    safeSet(lang); // persisted only when the visitor actively chooses a language
    apply(lang);
  }

  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  apply(initialLang());
})();
