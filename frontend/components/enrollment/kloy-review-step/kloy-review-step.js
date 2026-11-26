// Step 4 – read-back summary, policyholder contact details, documents and consents.
import "../../ui/kloy-field/kloy-field.js";
import { define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import {
  formatDate,
  formatMoney,
  formatNumber,
} from "../../../js/core/format.js";
import { checkbox, icon, summaryCard, text } from "../../../js/ui/templates.js";
import {
  chosenOptions,
  selectedPackage,
  totalPremium,
} from "../kloy-enrollment/enrollment-state.js";
import { WizardStep } from "../wizard-step.js";

const DOCUMENTS = ["doc.pre", "doc.gc", "doc.data"];
// Checkbox id → consent field in the API request.
const CONSENTS = {
  "c-pre": { label: "con.pre", field: "pre_contractual_information" },
  "c-gc": { label: "con.gc", field: "general_conditions" },
  "c-data": { label: "con.data", field: "data_processing" },
};

class KloyReviewStep extends WizardStep {
  template() {
    return html` ${this.header("r.title", "r.sub")}
      <div class="sums"></div>

      ${text("r.contact", "h3", { class: "panel__section" })}
      <div class="grid">
        <kloy-field
          name="first"
          label="h.first"
          autocomplete="given-name"
        ></kloy-field>
        <kloy-field
          name="last"
          label="h.last"
          autocomplete="family-name"
        ></kloy-field>
        <kloy-field
          name="email"
          label="h.email"
          type="email"
          autocomplete="email"
        ></kloy-field>
        <kloy-field
          name="phone"
          label="h.phone"
          type="tel"
          autocomplete="tel"
        ></kloy-field>
      </div>

      ${text("r.docs", "h3", { class: "panel__section" })}
      <ul class="docs">
        ${DOCUMENTS.map((key) => html`<li>${icon("fa-file-pdf")} ${text(key, "a", { href: "#" })}</li>`)}
      </ul>

      ${text("r.consents", "h3", { class: "panel__section", id: "consents-title" })}
      <div class="consents" role="group" aria-labelledby="consents-title">
        ${Object.entries(CONSENTS).map(([id, c]) => checkbox({ id, label: c.label }))}
      </div>
      <p class="field__err consents__err" aria-live="polite"></p>`;
  }

  mounted() {
    this.consentError = this.$(".consents__err");
  }

  readHolder() {
    return {
      first_name: this.value("first"),
      last_name: this.value("last"),
      email: this.value("email"),
      phone: this.value("phone").replace(/\s/g, ""),
    };
  }

  readConsents() {
    return Object.fromEntries(
      Object.entries(CONSENTS).map(([id, c]) => [
        c.field,
        this.querySelector(`#${id}`).checked,
      ]),
    );
  }

  validate() {
    const fieldsValid = this.applyRules({
      first: (v) => (v ? "" : "val.required"),
      last: (v) => (v ? "" : "val.required"),
      email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? "" : "val.email"),
      phone: (v) =>
        /^\+?\d{9,15}$/.test(v.replace(/\s/g, "")) ? "" : "val.phone",
    });
    const consentsValid = Object.values(this.readConsents()).every(Boolean);
    this.#setConsentError(consentsValid ? "" : "val.consent");
    return fieldsValid && consentsValid;
  }

  focusInvalid() {
    const field = this.$("kloy-field.is-invalid");
    if (field) field.focus();
    else this.$(".consents input:not(:checked)")?.focus();
  }

  reset() {
    this.$$("kloy-field").forEach((field) => {
      field.value = "";
    });
    this.$$(".consents input").forEach((input) => {
      input.checked = false;
    });
    this.clearErrors();
    this.#setConsentError("");
  }

  update(state) {
    const pkg = selectedPackage(state);
    const sums = this.$(".sums");
    if (!pkg || !state.vehicle || !state.driver) {
      sums.replaceChildren();
      return;
    }
    const { vehicle: v, driver: d } = state;
    const names = (options) =>
      options.map((o) => t(`opt.${o.code}`)).join(", ") || t("r.none");
    sums.innerHTML = String(
      html` ${summaryCard({
        title: t("r.vehicle"),
        icon: "fa-car",
        rows: [
          [t("r.model"), `BMW ${v.model_code}`],
          [t("r.price"), formatMoney(v.list_price)],
          [t("r.start"), formatDate(v.delivery_date)],
        ],
      })}
      ${summaryCard({
        title: t("r.driver"),
        icon: "fa-user",
        rows: [
          [t("r.birth"), formatDate(d.birth_date)],
          [t("r.licence"), formatDate(d.licence_since)],
          [t("r.claims"), d.claims_3y],
          [t("r.km"), formatNumber(d.annual_km)],
          [t("r.postcode"), d.postcode],
          [t("r.parking"), t(`park.${d.parking}`)],
          [t("r.charging"), t(`chg.${d.charging}`)],
        ],
      })}
      ${summaryCard({
        title: t("r.cover"),
        icon: "fa-shield-halved",
        rows: [
          [t("r.package"), t(`pkg.${pkg.id}.name`)],
          [t("r.included"), names(pkg.options.filter((o) => o.included))],
          [t("r.addons"), names(chosenOptions(state))],
          [t("r.freq"), t(`c.${state.freq}`)],
          [
            t("r.total"),
            `${formatMoney(totalPremium(state))} ${t(`c.per.${state.freq}`)}`,
          ],
        ],
      })}`,
    );
  }

  #setConsentError(key) {
    if (key) this.consentError.dataset.i18n = key;
    else delete this.consentError.dataset.i18n;
    this.consentError.textContent = key ? t(key) : "";
  }
}

define("kloy-review-step", KloyReviewStep);
