// Base class for enrollment steps. A step is a panel inside <kloy-enrollment>:
//   validate() → boolean (shows its own errors)      update(state) → re-render from state
//   reset()    → clear user input                    focusInvalid() → focus first invalid control
import { KloyElement } from "../../js/core/kloy-element.js";
import { html } from "../../js/core/html.js";
import { text } from "../../js/ui/templates.js";

export class WizardStep extends KloyElement {
  /** Panel heading + intro paragraph. */
  header(titleKey, subKey) {
    return html`${text(titleKey, "h2", { class: "panel__title", tabindex: "-1" })}${text(subKey, "p", { class: "panel__sub" })}`;
  }

  /** <kloy-field> by name. */
  field(name) {
    return this.querySelector(`kloy-field[name="${name}"]`);
  }

  /** Trimmed value of a field by name. */
  value(name) {
    return this.field(name).value.trim();
  }

  /**
   * Runs rules of the form { fieldName: value => errorKey | '' } and shows the errors.
   * @returns {boolean} true when every field is valid
   */
  applyRules(rules) {
    let valid = true;
    for (const [name, rule] of Object.entries(rules)) {
      valid = this.field(name).setError(rule(this.value(name))) && valid;
    }
    return valid;
  }

  clearErrors() {
    this.$$("kloy-field").forEach((field) => field.setError(""));
  }

  focusInvalid() {
    this.$("kloy-field.is-invalid")?.focus();
  }

  validate() {
    return true;
  }

  update() {}

  reset() {}
}
