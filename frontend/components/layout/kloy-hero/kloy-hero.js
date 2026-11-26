// <kloy-hero target="#enroll"> – headline, "from" price and CTA that scrolls to `target`.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import { CONFIG } from "../../../js/core/config.js";
import { formatMoney } from "../../../js/core/format.js";
import { button, text } from "../../../js/ui/templates.js";

class KloyHero extends KloyElement {
  template() {
    return html` <section class="hero">
      <span class="hero__from"></span>
      ${text("hero.title", "h1")} ${text("hero.sub", "p")}
      ${button({ label: "hero.cta", icon: "fa-shield-halved", iconEnd: "fa-chevron-right", attrs: { "data-cta": true } })}
    </section>`;
  }

  mounted() {
    this.$("[data-cta]").addEventListener("click", () => {
      document
        .querySelector(this.getAttribute("target") || "#enroll")
        ?.scrollIntoView({ behavior: "smooth" });
    });
    this.localize();
  }

  // Price is formatted for the active locale, so it is re-rendered on language change.
  localize() {
    this.$(".hero__from").textContent = t("hero.from", {
      price: formatMoney(CONFIG.HERO_FROM_MONTHLY),
    });
  }
}

define("kloy-hero", KloyHero);
