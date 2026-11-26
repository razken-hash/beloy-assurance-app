// Step 5 – payment reference for the issued contract, with copy-to-clipboard.
import { define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import {
  formatDate,
  formatMoney,
  groupDigits,
} from "../../../js/core/format.js";
import {
  definitionList,
  icon,
  notice,
  text,
} from "../../../js/ui/templates.js";
import { WizardStep } from "../wizard-step.js";

const HOW_TO_PAY = ["p.how1", "p.how2", "p.how3"];

class KloyPaymentStep extends WizardStep {
  template() {
    return html` ${this.header("p.title", "p.sub")}
      <div class="payment"></div>`;
  }

  mounted() {
    this.addEventListener("click", (event) => {
      const button = event.target.closest("[data-copy]");
      if (button) this.#copyReference(button);
    });
  }

  update(state) {
    this.contract = state.contract;
    const container = this.$(".payment");
    if (!this.contract) {
      container.replaceChildren();
      return;
    }
    const { payment, policy_number, status, starts_on, ends_on } =
      this.contract;
    container.innerHTML = String(
      html` <div class="refcard">
          <div class="refcard__row">
            <div>
              <small>${t("p.entity")}</small
              ><span class="refcard__num">${payment.entity}</span>
            </div>
            <div>
              <small>${t("p.amount")}</small
              ><span class="refcard__num">${formatMoney(payment.amount)}</span>
            </div>
          </div>
          <div class="refcard__row">
            <div>
              <small>${t("p.reference")}</small
              ><span class="refcard__num"
                >${groupDigits(payment.reference)}</span
              >
            </div>
            <button type="button" class="btn btn--secondary" data-copy>
              ${icon("fa-copy", { variant: "regular" })} ${text("p.copy")}
            </button>
          </div>
        </div>
        ${notice({ body: "p.warn" })}
        ${text("p.how", "h3", { class: "panel__section" })}
        <ol class="pay-steps">
          ${HOW_TO_PAY.map((key) => text(key, "li"))}
        </ol>
        <section class="sum">
          ${definitionList([
            [t("p.policy"), policy_number],
            [t("p.status"), t(`status.${status}`)],
            [t("p.method"), t(`method.${payment.method}`)],
            [t("p.start"), formatDate(starts_on)],
            [t("p.end"), formatDate(ends_on)],
            [t("p.due"), formatDate(payment.due_by)],
          ])}
        </section>`,
    );
  }

  async #copyReference(button) {
    const reference = this.contract.payment.reference;
    try {
      await navigator.clipboard.writeText(reference);
    } catch {
      // Clipboard API unavailable (http, older browsers): fall back to a hidden textarea.
      const area = Object.assign(document.createElement("textarea"), {
        value: reference,
      });
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    const label = button.querySelector("[data-i18n]");
    label.dataset.i18n = "p.copied";
    label.textContent = t("p.copied");
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => {
      label.dataset.i18n = "p.copy";
      label.textContent = t("p.copy");
    }, 2000);
  }
}

define("kloy-payment-step", KloyPaymentStep);
