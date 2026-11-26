// Safe localStorage access: private mode, blocked cookies or quota errors never break the app.
export const STORAGE_KEYS = Object.freeze({
  theme: "kloy.theme",
  lang: "kloy.lang",
});

export const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable: the preference simply isn't remembered */
    }
  },
};
