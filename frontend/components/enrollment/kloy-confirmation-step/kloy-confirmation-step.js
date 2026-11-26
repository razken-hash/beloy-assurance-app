// Step 6 – confirmation. "Start again" emits `enrollment-restart`.
import { define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import { formatDate } from "../../../js/core/format.js";
import { button, icon, text } from "../../../js/ui/templates.js";
import { WizardStep } from "../wizard-step.js";

class KloyConfirmationStep extends WizardStep {
  template() {
    return html` <div class="confirmation">
      ${icon("fa-circle-check", { className: "confirmation__icon" })}
      ${text("f.title", "h2", { class: "panel__title", tabindex: "-1" })}
      <p class="panel__sub confirmation__body"></p>
      ${button({ label: "f.again", variant: "secondary", attrs: { "data-restart": true } })}
    </div>`;
  }

  mounted() {
    this.$("[data-restart]").addEventListener("click", () =>
      this.emit("enrollment-restart"),
    );
  }

  update(state) {
    const contract = state.contract;
    this.$(".confirmation__body").textContent = contract
      ? t("f.body", {
          policy: contract.policy_number,
          due: formatDate(contract.payment.due_by),
          start: formatDate(contract.starts_on),
        })
      : "";
  }
}

define("kloy-confirmation-step", KloyConfirmationStep);
