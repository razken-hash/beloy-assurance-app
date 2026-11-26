// <kloy-header> – logo, navigation (collapsible on mobile), language switcher and theme toggle.
import "../../ui/kloy-language-switcher/kloy-language-switcher.js";
import "../../ui/kloy-theme-toggle/kloy-theme-toggle.js";
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { icon, text } from "../../../js/ui/templates.js";

class KloyHeader extends KloyElement {
  template() {
    return html` <header class="header">
      <div class="header__container">
        <a href="#" class="header__logo">kLoy</a>
        <nav class="header__nav" id="header-nav">
          <div class="header__links">
            ${text("nav.addons", "a", { href: "#addons" })}
            ${text("nav.enroll", "a", { href: "#enroll" })}
          </div>
        </nav>
        <div class="header__actions">
          <kloy-language-switcher></kloy-language-switcher>
          <kloy-theme-toggle></kloy-theme-toggle>
        </div>
        <button
          type="button"
          class="icon-btn header__menu-toggle"
          aria-controls="header-nav"
          aria-expanded="false"
          data-i18n-aria-label="hdr.menu"
        >
          ${icon("fa-bars")}
        </button>
      </div>
    </header>`;
  }

  mounted() {
    this.nav = this.$(".header__nav");
    this.toggle = this.$(".header__menu-toggle");
    this.toggle.addEventListener("click", () =>
      this.setMenu(!this.nav.classList.contains("is-open")),
    );
    // Close the mobile menu after following a link.
    this.nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) this.setMenu(false);
    });
  }

  setMenu(open) {
    this.nav.classList.toggle("is-open", open);
    this.toggle.setAttribute("aria-expanded", String(open));
    this.toggle.querySelector("i").className =
      `fa-solid ${open ? "fa-xmark" : "fa-bars"}`;
  }
}

define("kloy-header", KloyHeader);
