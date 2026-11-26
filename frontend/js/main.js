// Application entry point.
// 1. Theme (already applied by boot.js; this wires the toggle + OS changes).
// 2. Translations: load the saved / detected language before any component renders,
//    so nothing flashes untranslated keys.
// 3. Components: defining them upgrades every <kloy-*> element on the page.
import { theme } from "./core/theme.js";
import { i18n } from "./core/i18n.js";

theme.init();
try {
  await i18n.init();
} catch (error) {
  console.error("[app] translations unavailable", error);
}
await import("../components/index.js");
document.documentElement.classList.add("is-ready");
