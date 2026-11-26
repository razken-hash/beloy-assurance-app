// Step 1 – vehicle details.
import "../../ui/kloy-field/kloy-field.js";
import { define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { CONFIG } from "../../../js/core/config.js";
import { tomorrow } from "../../../js/core/dates.js";
import { notice } from "../../../js/ui/templates.js";
import { WizardStep } from "../wizard-step.js";

class KloyVehicleStep extends WizardStep {
  template() {
    return html` ${this.header("v.title", "v.sub")}
      <div class="grid">
        <kloy-field name="make" label="v.make" type="select"
          ><option value="BMW">BMW</option></kloy-field
        >
        <kloy-field name="model" label="v.model" type="select"></kloy-field>
        <kloy-field
          name="price"
          label="v.price"
          type="number"
          min="1"
          step="1"
          inputmode="numeric"
        ></kloy-field>
        <kloy-field name="date" label="v.date" type="date"></kloy-field>
      </div>
      ${notice({ body: "v.info" })}`;
  }

  mounted() {
    const defaults = CONFIG.DEFAULT_VEHICLE;
    this.field("model").setOptions(
      CONFIG.MODELS.map((model) => ({ value: model })),
    );
    this.field("model").value = defaults.model_code;
    this.field("price").value = defaults.list_price / 100;
    this.field("date").value = defaults.delivery_date;
    this.field("date").setControlAttributes({ min: tomorrow() });
  }

  read() {
    return {
      model_code: this.value("model"),
      list_price: Math.round(parseFloat(this.value("price")) * 100),
      delivery_date: this.value("date"),
    };
  }

  validate() {
    return this.applyRules({
      price: (value) => (parseFloat(value) > 0 ? "" : "val.number"),
      date: (value) =>
        !value ? "val.required" : value < tomorrow() ? "val.date" : "",
    });
  }
}

define("kloy-vehicle-step", KloyVehicleStep);
