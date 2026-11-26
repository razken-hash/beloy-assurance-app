// <kloy-addons> – "What's covered" section with an infinite marquee of add-on cards.
// The track is duplicated (aria-hidden + inert) so the loop is seamless.
import "../kloy-addon-card/kloy-addon-card.js";
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { CONFIG } from "../../../js/core/config.js";
import { text } from "../../../js/ui/templates.js";

class KloyAddons extends KloyElement {
  template() {
    const cards = CONFIG.ADDONS.map(
      (code) => html`<kloy-addon-card code="${code}"></kloy-addon-card>`,
    );
    return html` <section class="strip">
      <div class="wrap">
        ${text("addons.title", "h2", { class: "strip__title" })}
        ${text("addons.sub", "p", { class: "strip__sub" })}
        <div class="tiles">
          <div class="tiles__track">${cards}</div>
          <div class="tiles__track" aria-hidden="true" inert>${cards}</div>
        </div>
      </div>
    </section>`;
  }
}

define("kloy-addons", KloyAddons);
