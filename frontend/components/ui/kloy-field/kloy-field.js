// <kloy-field> – labelled form control with translated label, hint and error.
//
//   <kloy-field name="postcode" label="d.postcode" inputmode="numeric" maxlength="5"
//               placeholder-key="ph.postcode"></kloy-field>
//   <kloy-field name="parking" label="d.parking" type="select">
//     <option value="garage" data-i18n="park.garage"></option>
//   </kloy-field>
//
// type: text (default) | email | tel | number | date | select
// Any of PASSTHROUGH is copied to the native control. Value, error and focus are exposed as API.
//
// type="select" renders a styled popup listbox (same look and behaviour as the language menu,
// via js/ui/listbox.js). A hidden native <select> stays the source of truth: it holds the value,
// the name and the translated <option>s, and fires `change` when the user picks an option.
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html, attrs, raw } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import { icon } from "../../../js/ui/templates.js";
import { Listbox } from "../../../js/ui/listbox.js";

const PASSTHROUGH = [
  "min",
  "max",
  "step",
  "inputmode",
  "maxlength",
  "minlength",
  "pattern",
  "autocomplete",
  "required",
  "disabled",
  "readonly",
];

class KloyField extends KloyElement {
  template() {
    const name = this.getAttribute("name");
    const id = `field-${name}`;
    const type = this.getAttribute("type") || "text";
    const label = this.getAttribute("label");
    const hint = this.getAttribute("hint");
    const options = [...this.querySelectorAll(":scope > option")].map(
      (option) => option.outerHTML,
    );
    const passthrough = Object.fromEntries(
      PASSTHROUGH.filter((attr) => this.hasAttribute(attr)).map((attr) => [
        attr,
        this.getAttribute(attr) || true,
      ]),
    );
    const describedBy = [hint && `${id}-hint`, `${id}-err`]
      .filter(Boolean)
      .join(" ");

    const control =
      type === "select"
        ? html`
				<div class="field__select">
					<select${attrs({ id: `${id}-native`, name, class: "field__native", tabindex: "-1", "aria-hidden": "true", hidden: true, ...passthrough })}>${raw(options.join(""))}</select>
					<button${attrs({
            type: "button",
            id,
            class: "field__control field__trigger",
            "aria-haspopup": "listbox",
            "aria-expanded": "false",
            "aria-controls": `${id}-list`,
            "aria-labelledby": `${id}-label ${id}-value`,
            "aria-describedby": describedBy,
            disabled: passthrough.disabled,
          })}>
						<span class="field__value" id="${id}-value"></span>
						${icon("fa-chevron-down", { className: "field__chevron" })}
					</button>
					<ul class="listbox field__menu" id="${id}-list" role="listbox" tabindex="-1" aria-labelledby="${id}-label" hidden></ul>
				</div>`
        : html`<input${attrs({ id, name, class: "field__control", "aria-describedby": describedBy, ...passthrough, type, "data-i18n-placeholder": this.getAttribute("placeholder-key") })}></input${attrs({ id, name, class: "field__control", "aria-describedby": describedBy, ...passthrough, type, "data-i18n-placeholder": this.getAttribute("placeholder-key") })}>`;

    return html` <div class="field">
      <label
        class="field__label"
        id="${id}-label"
        for="${id}"
        data-i18n="${label}"
      ></label>
      ${control}
      ${hint && html`<small class="field__hint" id="${id}-hint" data-i18n="${hint}"></small>`}
      <p class="field__err" id="${id}-err" aria-live="polite"></p>
    </div>`;
  }

  mounted() {
    this.control = this.$(".field__control"); // focusable element: <input> or the select trigger
    this.native = this.$(".field__native") ?? this.control; // holds the value
    this.errorElement = this.$(".field__err");
    if (this.isSelect) {
      this.menu = this.$(".field__menu");
      this.listbox = new Listbox({
        root: this.$(".field__select"),
        button: this.control,
        menu: this.menu,
        floating: true,
        selectedIndex: () => this.native.selectedIndex,
        onSelect: (option) => this.pick(option.dataset.value),
      });
      this.renderOptions();
    }
    if (this.hasAttribute("value")) this.value = this.getAttribute("value");
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.listbox?.destroy();
  }

  // Option labels are translated on the native <option>s; mirror them into the popup.
  localize() {
    if (this.isSelect) this.renderOptions();
  }

  get isSelect() {
    return this.native instanceof HTMLSelectElement;
  }

  get name() {
    return this.getAttribute("name");
  }

  get value() {
    return this.native?.value ?? "";
  }

  set value(value) {
    if (!this.native) return;
    this.native.value = value ?? "";
    if (this.isSelect) this.syncSelected();
  }

  /** Replaces <select> options: [{ value, label?: text, labelKey?: i18n key }]. */
  setOptions(options) {
    const current = this.value;
    this.native.innerHTML = String(
      html`${options.map((o) => html`<option${attrs({ value: o.value, "data-i18n": o.labelKey })}>${o.labelKey ? t(o.labelKey) : (o.label ?? o.value)}</option>`)}`,
    );
    if (current) this.native.value = current;
    this.renderOptions();
  }

  /** Copies attributes onto the native control (e.g. dynamic min / max dates). */
  setControlAttributes(map) {
    for (const [name, value] of Object.entries(map))
      this.native.setAttribute(name, value);
  }

  /** Shows a translated error (stays translated on language change). Empty key clears it. */
  setError(key = "") {
    this.classList.toggle("is-invalid", Boolean(key));
    if (key) {
      this.control.setAttribute("aria-invalid", "true");
      this.errorElement.dataset.i18n = key;
      this.errorElement.textContent = t(key);
    } else {
      this.control.removeAttribute("aria-invalid");
      delete this.errorElement.dataset.i18n;
      this.errorElement.textContent = "";
    }
    return !key;
  }

  focus(options) {
    this.control?.focus(options);
  }

  // ---------------------------------------------------------------- select popup

  /** Rebuilds the popup options from the native <option>s. */
  renderOptions() {
    const listId = this.menu.id;
    this.menu.innerHTML = String(
      html`${[...this.native.options].map(
        (option, i) => html`
			<li${attrs({ class: "listbox__option", role: "option", id: `${listId}-${i}`, "data-value": option.value, "aria-selected": "false", "aria-disabled": option.disabled ? "true" : null })}>
				<span class="listbox__text">${option.textContent}</span>
				${icon("fa-check", { className: "listbox__check" })}
			</li>`,
      )}`,
    );
    this.syncSelected();
  }

  /** Shows the selected option on the trigger and marks it in the list. */
  syncSelected() {
    const selected = this.native.selectedOptions[0];
    this.$(".field__value").textContent = selected?.textContent ?? "";
    this.menu.querySelectorAll('[role="option"]').forEach((li, i) => {
      li.setAttribute("aria-selected", String(i === this.native.selectedIndex));
    });
  }

  pick(value) {
    if (value === this.native.value) return;
    this.native.value = value;
    this.syncSelected();
    this.native.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

define("kloy-field", KloyField);
