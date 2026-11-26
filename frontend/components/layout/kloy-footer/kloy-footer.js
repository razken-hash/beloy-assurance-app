// <kloy-footer> – brand line and legal links.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { text } from "../../../js/ui/templates.js";

const LINKS = ["foot.terms", "foot.privacy", "foot.contact"];

class KloyFooter extends KloyElement {
  template() {
    return html` <footer class="footer">
      <span class="footer__logo">kLoy</span>
      ${text("brand.tag")}
      <span class="footer__spacer"></span>
      ${LINKS.map((key) => text(key, "a", { href: "#" }))}
    </footer>`;
  }
}

define("kloy-footer", KloyFooter);
