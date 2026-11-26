// Base class for every kLoy custom element (light DOM, so global tokens and styles apply).
//
// Subclasses implement any of:
//   template()  → html`` markup rendered once, on first connect
//   mounted()   → called after the first render (wire events, query children)
//   localize()  → called when the language changes (re-render dynamic, non-data-i18n text)
// Static text should use data-i18n attributes: it is translated automatically.
import { i18n } from "./i18n.js";

export class KloyElement extends HTMLElement {
  #rendered = false;
  #unsubscribe = null;

  connectedCallback() {
    if (!this.#rendered) {
      this.#rendered = true;
      const markup = this.template?.();
      if (markup !== undefined) this.innerHTML = String(markup);
      i18n.translate(this);
      this.mounted?.();
    }
    if (this.localize && !this.#unsubscribe) {
      this.#unsubscribe = i18n.onChange(() => this.localize());
    }
  }

  disconnectedCallback() {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
  }

  /** Dispatches a bubbling custom event from this element. */
  emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
  }

  $(selector) {
    return this.querySelector(selector);
  }

  $$(selector) {
    return [...this.querySelectorAll(selector)];
  }
}

/** Defines a custom element once (safe if a module is evaluated twice). */
export function define(name, constructor) {
  if (!customElements.get(name)) customElements.define(name, constructor);
}
