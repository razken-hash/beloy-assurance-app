// Translation service.
// - Picks the language saved in localStorage, otherwise the browser's preferred supported language.
// - Translates static markup through data attributes and notifies subscribers for dynamic content.
//
//   data-i18n="key"              → textContent
//   data-i18n-placeholder="key"  → placeholder
//   data-i18n-aria-label="key"   → aria-label
//   data-i18n-title="key"        → title
import { storage, STORAGE_KEYS } from "./storage.js";

export const LANGUAGES = Object.freeze({
  en: { name: "English", short: "EN", locale: "en-GB" },
  fr: { name: "Français", short: "FR", locale: "fr-FR" },
  es: { name: "Español", short: "ES", locale: "es-ES" },
});
const DEFAULT_LANG = "en";
const ATTRIBUTES = [
  [
    "data-i18n",
    (el, text) => {
      el.textContent = text;
    },
  ],
  ["data-i18n-placeholder", (el, text) => el.setAttribute("placeholder", text)],
  ["data-i18n-aria-label", (el, text) => el.setAttribute("aria-label", text)],
  ["data-i18n-title", (el, text) => el.setAttribute("title", text)],
];
const SELECTOR = ATTRIBUTES.map(([attr]) => `[${attr}]`).join(",");

const isSupported = (lang) => Object.hasOwn(LANGUAGES, lang);

class I18n extends EventTarget {
  lang = DEFAULT_LANG;
  #dict = {};
  #cache = new Map();

  get locale() {
    return LANGUAGES[this.lang].locale;
  }

  /** Loads the saved or detected language. Call once before rendering. */
  init() {
    return this.setLanguage(this.#initialLanguage(), { persist: false });
  }

  async setLanguage(lang, { persist = true } = {}) {
    if (!isSupported(lang)) lang = DEFAULT_LANG;
    try {
      this.#dict = await this.#load(lang);
    } catch (error) {
      console.error(`[i18n] could not load "${lang}"`, error);
      if (lang === DEFAULT_LANG) throw error;
      return this.setLanguage(DEFAULT_LANG, { persist });
    }
    this.lang = lang;
    document.documentElement.lang = lang;
    if (persist) storage.set(STORAGE_KEYS.lang, lang);
    this.translate(document);
    this.dispatchEvent(new CustomEvent("change", { detail: { lang } }));
  }

  /** Translates a key, replacing `{name}` placeholders. Missing keys return the key itself. */
  t(key, params = {}) {
    const text = this.#dict[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) =>
      name in params ? String(params[name]) : match,
    );
  }

  has(key) {
    return key in this.#dict;
  }

  /** Applies translations to every annotated element inside `root` (including root itself). */
  translate(root = document) {
    const elements = root.querySelectorAll(SELECTOR);
    const all =
      root instanceof Element && root.matches(SELECTOR)
        ? [root, ...elements]
        : elements;
    for (const el of all) {
      for (const [attr, apply] of ATTRIBUTES) {
        const key = el.getAttribute(attr);
        if (key) apply(el, this.t(key));
      }
    }
  }

  /** Subscribes to language changes. Returns an unsubscribe function. */
  onChange(callback) {
    const handler = (event) => callback(event.detail.lang);
    this.addEventListener("change", handler);
    return () => this.removeEventListener("change", handler);
  }

  #initialLanguage() {
    const saved = storage.get(STORAGE_KEYS.lang);
    if (isSupported(saved)) return saved;
    const preferred = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    return (
      preferred
        .map((tag) => String(tag).slice(0, 2).toLowerCase())
        .find(isSupported) ?? DEFAULT_LANG
    );
  }

  async #load(lang) {
    if (!this.#cache.has(lang)) {
      const request = fetch(
        new URL(`../../i18n/${lang}.json`, import.meta.url),
      ).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      });
      this.#cache.set(lang, request);
      request.catch(() => this.#cache.delete(lang));
    }
    return this.#cache.get(lang);
  }
}

export const i18n = new I18n();
export const t = (key, params) => i18n.t(key, params);
