// <kloy-wizard-actions> – Previous / Next bar. Emits `wizard-prev` and `wizard-next`.
// Driven entirely through set({ prev, next, nextLabel, disabled, loading }).
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import { button, icon } from "../../../js/ui/templates.js";

class KloyWizardActions extends KloyElement {
  template() {
    return html` <div class="actions">
      ${button({ label: "btn.prev", variant: "secondary", icon: "fa-chevron-left", attrs: { "data-action": "prev" } })}
      <button type="button" class="btn btn--primary" data-action="next">
        ${icon("fa-spinner", { className: "fa-spin btn__spinner" })}
        <span data-label></span>
        ${icon("fa-chevron-right")}
      </button>
    </div>`;
  }

  mounted() {
    this.prevButton = this.$('[data-action="prev"]');
    this.nextButton = this.$('[data-action="next"]');
    this.nextLabel = this.$("[data-label]");
    this.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (action) this.emit(`wizard-${action}`);
    });
  }

  get nextVisible() {
    return !this.nextButton.hidden;
  }

  get prevVisible() {
    return !this.prevButton.hidden;
  }

  set({ prev, next, nextLabel, disabled, loading }) {
    if (prev !== undefined) this.prevButton.hidden = !prev;
    if (next !== undefined) this.nextButton.hidden = !next;
    if (nextLabel) {
      this.nextLabel.dataset.i18n = nextLabel;
      this.nextLabel.textContent = t(nextLabel);
    }
    if (loading !== undefined) {
      this.nextButton.classList.toggle("is-loading", loading);
      this.nextButton.setAttribute("aria-busy", String(loading));
      this.prevButton.disabled = loading;
    }
    if (disabled !== undefined) this.nextButton.disabled = disabled;
  }
}

define("kloy-wizard-actions", KloyWizardActions);
