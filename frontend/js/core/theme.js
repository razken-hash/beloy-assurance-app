// Light / dark theme service.
// An explicit choice is saved in localStorage; until then the OS preference is followed live.
// js/boot.js applies the same rule before first paint so there is no flash of the wrong theme.
import { storage, STORAGE_KEYS } from "./storage.js";

export const THEMES = Object.freeze(["light", "dark"]);
const systemQuery = matchMedia("(prefers-color-scheme: dark)");
const systemTheme = () => (systemQuery.matches ? "dark" : "light");

class ThemeService extends EventTarget {
  get saved() {
    const value = storage.get(STORAGE_KEYS.theme);
    return THEMES.includes(value) ? value : null;
  }

  get current() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  init() {
    this.#apply(this.saved ?? systemTheme());
    systemQuery.addEventListener("change", () => {
      if (!this.saved) this.#apply(systemTheme());
    });
  }

  set(theme) {
    if (!THEMES.includes(theme)) return;
    storage.set(STORAGE_KEYS.theme, theme);
    this.#apply(theme);
  }

  toggle() {
    this.set(this.current === "dark" ? "light" : "dark");
  }

  onChange(callback) {
    const handler = (event) => callback(event.detail.theme);
    this.addEventListener("change", handler);
    return () => this.removeEventListener("change", handler);
  }

  #apply(theme) {
    const root = document.documentElement;
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
      meta.content =
        getComputedStyle(root).getPropertyValue("--surface").trim() ||
        meta.content;
    this.dispatchEvent(new CustomEvent("change", { detail: { theme } }));
  }
}

export const theme = new ThemeService();
