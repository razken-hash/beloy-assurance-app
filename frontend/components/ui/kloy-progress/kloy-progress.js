// <kloy-progress> – step indicator. Steps come from CONFIG.STEPS; call setStep(index).
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { CONFIG } from "../../../js/core/config.js";
import { icon, text } from "../../../js/ui/templates.js";

class KloyProgress extends KloyElement {
  template() {
    return html` <ol class="progress" data-i18n-aria-label="aria.progress">
      ${CONFIG.STEPS.map(
        (step) =>
          html` <li class="progress__step">
            <span class="progress__dot">${icon(step.icon)}</span>
            ${text(`step.${step.key}`, "span", { class: "progress__label" })}
          </li>`,
      )}
    </ol>`;
  }

  setStep(current) {
    this.$$(".progress__step").forEach((li, i) => {
      li.classList.toggle("is-done", i < current);
      li.classList.toggle("is-current", i === current);
      if (i === current) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  }
}

define("kloy-progress", KloyProgress);
