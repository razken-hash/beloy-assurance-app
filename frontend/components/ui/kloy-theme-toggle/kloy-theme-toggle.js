// <kloy-theme-toggle> – switches light / dark; the choice is saved by the theme service.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { theme } from "../../../js/core/theme.js";
import { icon } from "../../../js/ui/templates.js";

class KloyThemeToggle extends KloyElement {
  template() {
    return html` <button
      type="button"
      class="icon-btn"
      data-i18n-aria-label="hdr.theme"
      data-i18n-title="hdr.theme"
    >
      ${icon("fa-moon")}
    </button>`;
  }

  mounted() {
    this.button = this.$("button");
    this.button.addEventListener("click", () => theme.toggle());
    this.sync();
  }

  connectedCallback() {
    super.connectedCallback();
    this.stopSync ??= theme.onChange(() => this.sync());
    this.sync();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopSync?.();
    this.stopSync = null;
  }

  sync() {
    const dark = theme.current === "dark";
    this.button.setAttribute("aria-pressed", String(dark));
    this.button.querySelector("i").className =
      `fa-solid ${dark ? "fa-sun" : "fa-moon"}`;
  }
}

define("kloy-theme-toggle", KloyThemeToggle);
