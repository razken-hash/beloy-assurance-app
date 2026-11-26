// <kloy-language-switcher> – accessible listbox popup listing every language in LANGUAGES.
// Open / close / keyboard behaviour comes from the shared Listbox (js/ui/listbox.js),
// the same one select-type <kloy-field>s use, so both menus look and behave alike.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { i18n, LANGUAGES } from "../../../js/core/i18n.js";
import { icon } from "../../../js/ui/templates.js";
import { Listbox } from "../../../js/ui/listbox.js";

let instances = 0;

class KloyLanguageSwitcher extends KloyElement {
  template() {
    const id = `lang-list-${++instances}`;
    return html` <div class="lang">
      <button
        type="button"
        class="icon-btn lang__button"
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-controls="${id}"
        data-i18n-aria-label="hdr.lang"
        data-i18n-title="hdr.lang"
      >
        ${icon("fa-globe")}
        <span class="lang__current"></span>
      </button>
      <ul
        class="listbox lang__menu"
        id="${id}"
        role="listbox"
        tabindex="-1"
        data-i18n-aria-label="hdr.lang"
        hidden
      >
        ${Object.entries(LANGUAGES).map(
          ([code, lang]) =>
            html` <li
              class="listbox__option"
              role="option"
              id="${id}-${code}"
              data-lang="${code}"
              lang="${code}"
              aria-selected="false"
            >
              <span class="lang__short">${lang.short}</span>
              <span>${lang.name}</span>
              ${icon("fa-check", { className: "listbox__check" })}
            </li>`,
        )}
      </ul>
    </div>`;
  }

  mounted() {
    this.options = this.$$("[data-lang]");
    this.listbox = new Listbox({
      root: this,
      button: this.$(".lang__button"),
      menu: this.$(".lang__menu"),
      selectedIndex: () =>
        this.options.findIndex((option) => option.dataset.lang === i18n.lang),
      onSelect: (option) => {
        if (option.dataset.lang !== i18n.lang)
          i18n.setLanguage(option.dataset.lang);
      },
    });
    this.sync();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.listbox?.destroy();
  }

  // Called on every language change (KloyElement hook).
  localize() {
    this.sync();
  }

  sync() {
    this.$(".lang__current").textContent = LANGUAGES[i18n.lang].short;
    this.options.forEach((option) =>
      option.setAttribute(
        "aria-selected",
        String(option.dataset.lang === i18n.lang),
      ),
    );
  }
}

define("kloy-language-switcher", KloyLanguageSwitcher);
