// <kloy-notice> – API error area. show(key) renders err.<key>.title/body/action;
// clicking the action emits `notice-action` with { key }.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { i18n } from "../../../js/core/i18n.js";
import { notice } from "../../../js/ui/templates.js";

class KloyNotice extends KloyElement {
  mounted() {
    this.addEventListener("click", (event) => {
      if (!event.target.closest("[data-notice-action]")) return;
      const key = this.key;
      this.clear();
      this.emit("notice-action", { key });
    });
  }

  show(key) {
    this.key = i18n.has(`err.${key}.title`) ? key : "generic";
    this.innerHTML = String(
      notice({
        tone: "error",
        title: `err.${this.key}.title`,
        body: `err.${this.key}.body`,
        action: {
          label: `err.${this.key}.action`,
          attrs: { "data-notice-action": true },
        },
      }),
    );
    this.emit("notice-change");
  }

  clear() {
    if (!this.key) return;
    this.key = null;
    this.replaceChildren();
    this.emit("notice-change");
  }
}

define("kloy-notice", KloyNotice);
