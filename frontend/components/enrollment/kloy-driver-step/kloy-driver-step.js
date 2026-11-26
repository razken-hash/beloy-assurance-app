// Step 2 – main driver details.
import "../../ui/kloy-field/kloy-field.js";
import { define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { CONFIG } from "../../../js/core/config.js";
import { today, yearsSince } from "../../../js/core/dates.js";
import { WizardStep } from "../wizard-step.js";

const PARKING = ["garage", "driveway", "street"];
const CHARGING = ["home", "work", "public"];
const options = (values, prefix) =>
  values.map(
    (v) => html`<option value="${v}" data-i18n="${prefix}.${v}"></option>`,
  );
const isWholeNumber = (value, min) =>
  value !== "" && Number.isInteger(Number(value)) && Number(value) >= min;

class KloyDriverStep extends WizardStep {
  template() {
    return html` ${this.header("d.title", "d.sub")}
      <div class="grid">
        <kloy-field
          name="birth"
          label="d.birth"
          type="date"
          autocomplete="bday"
        ></kloy-field>
        <kloy-field name="licence" label="d.licence" type="date"></kloy-field>
        <kloy-field
          name="claims"
          label="d.claims"
          type="number"
          min="0"
          step="1"
          inputmode="numeric"
        ></kloy-field>
        <kloy-field
          name="km"
          label="d.km"
          type="number"
          min="0"
          step="500"
          inputmode="numeric"
        ></kloy-field>
        <kloy-field
          name="postcode"
          label="d.postcode"
          inputmode="numeric"
          maxlength="5"
          autocomplete="postal-code"
          placeholder-key="ph.postcode"
        ></kloy-field>
        <kloy-field name="parking" label="d.parking" type="select"
          >${options(PARKING, "park")}</kloy-field
        >
        <kloy-field name="charging" label="d.charging" type="select"
          >${options(CHARGING, "chg")}</kloy-field
        >
      </div>`;
  }

  mounted() {
    const max = today();
    this.field("birth").setControlAttributes({ max });
    this.field("licence").setControlAttributes({ max });
    this.field("claims").value = CONFIG.DEFAULT_DRIVER.claims_3y;
    this.field("km").value = CONFIG.DEFAULT_DRIVER.annual_km;
    this.field("parking").value = CONFIG.DEFAULT_DRIVER.parking;
  }

  read() {
    return {
      birth_date: this.value("birth"),
      licence_since: this.value("licence"),
      claims_3y: parseInt(this.value("claims"), 10),
      annual_km: parseInt(this.value("km"), 10),
      postcode: this.value("postcode"),
      parking: this.value("parking"),
      charging: this.value("charging"),
    };
  }

  validate() {
    return this.applyRules({
      birth: (v) =>
        !v
          ? "val.required"
          : v > today()
            ? "val.pastdate"
            : yearsSince(v) < 18
              ? "val.age"
              : "",
      licence: (v) => (!v ? "val.required" : v > today() ? "val.pastdate" : ""),
      claims: (v) => (isWholeNumber(v, 0) ? "" : "val.number"),
      km: (v) => (isWholeNumber(v, 0) ? "" : "val.number"),
      postcode: (v) => (/^\d{5}$/.test(v) ? "" : "val.postcode"),
    });
  }
}

define("kloy-driver-step", KloyDriverStep);
