// <kloy-addon-card code="WALLBOX"> – feature card. Title / description come from
// opt.<code> and opt.<code>.desc, so it re-translates itself. Icon from CONFIG.ICONS or `icon`.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { CONFIG } from "../../../js/core/config.js";
import { icon, text } from "../../../js/ui/templates.js";
class KloyAddonCard extends KloyElement {
  template() {
    const code = this.getAttribute("code");
    const name =
      this.getAttribute("icon") || CONFIG.ICONS[code] || "fa-shield-halved";
    return html` <article class="addon-card">
      <div class="addon-card__icon">${icon(name)}</div>
      ${text(`opt.${code}`, "h3", { class: "addon-card__title" })}
      ${text(`opt.${code}.desc`, "p", { class: "addon-card__description" })}
    </article>`;
  }
}
define("kloy-addon-card", KloyAddonCard);
