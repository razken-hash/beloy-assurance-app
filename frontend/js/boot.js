// Runs synchronously in <head>, before the stylesheet paints, so the saved (or system) theme
// and language are in place on first paint. Keys and rules mirror js/core/theme.js and storage.js.
(function () {
  var root = document.documentElement;
  var saved = null;
  var lang = null;
  try {
    saved = localStorage.getItem("kloy.theme");
    lang = localStorage.getItem("kloy.lang");
  } catch (e) {
    /* storage unavailable */
  }
  if (saved !== "light" && saved !== "dark") {
    saved =
      window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  }
  root.setAttribute("data-theme", saved);
  if (lang === "en" || lang === "fr" || lang === "es") root.lang = lang;
})();
