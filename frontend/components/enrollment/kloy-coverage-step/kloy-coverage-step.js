// Step 3 – package + add-on selection. Emits `coverage-change` with one of:
//   { freq }                        payment frequency switched
//   { pkg }                         package chosen
//   { pkg, option, checked }        add-on toggled
import { define } from "../../../js/core/kloy-element.js";
import { html, attrs } from "../../../js/core/html.js";
import { t } from "../../../js/core/i18n.js";
import { CONFIG } from "../../../js/core/config.js";
import { formatMoney } from "../../../js/core/format.js";
import { button, emptyState, icon, text } from "../../../js/ui/templates.js";
import { totalPremium } from "../kloy-enrollment/enrollment-state.js";
import { WizardStep } from "../wizard-step.js";

const FREQUENCIES = ["annual", "monthly"];
const per = (freq) => t(`c.per.${freq}`);

const addonRow = (pkg, option, state, selected) => {
  const included = Boolean(option.included);
  const checked = included || (selected && state.opts.has(option.code));
  return html` <li
    class="addon${checked ? " is-on" : ""}${included ? " is-included" : ""}"
  >
    <label class="addon__label">
      <input
        type="checkbox"
        ${attrs({ value: option.code, "data-pkg": pkg.id, checked, disabled: included })}
      />
      ${icon(CONFIG.ICONS[option.code] || "fa-plus")}
      <span class="addon__name">${t(`opt.${option.code}`)}</span>
      ${
        included
          ? html`<small class="addon__price">${t("c.included")}</small>`
          : html`<small class="addon__price"
              >+ ${formatMoney(option.price[state.freq])}
              ${per(state.freq)}</small
            >`
      }
    </label>
  </li>`;
};

const offerCard = (pkg, state) => {
  const selected = state.pkg === pkg.id;
  const other = state.freq === "annual" ? "monthly" : "annual";
  return html` <article class="offer${selected ? " is-selected" : ""}">
    <header>
      <h3>${t(`pkg.${pkg.id}.name`)}</h3>
      <p class="muted">${t(`pkg.${pkg.id}.desc`)}</p>
    </header>
    <div>
      <p class="offer__price">
        <strong>${formatMoney(pkg.price[state.freq])}</strong>
        <span>${per(state.freq)}</span>
      </p>
      <p class="muted offer__alt">
        ${t("c.alt", { price: formatMoney(pkg.price[other]), per: per(other) })}
      </p>
    </div>
    <ul class="addons">
      ${pkg.options.map((option) => addonRow(pkg, option, state, selected))}
    </ul>
    <footer class="offer__footer">
      ${button({
        variant: selected ? "primary" : "secondary",
        label: selected ? "c.selected" : "c.select",
        icon: selected ? "fa-check" : "fa-plus",
        attrs: { "data-pick": pkg.id, "aria-pressed": String(selected) },
      })}
    </footer>
  </article>`;
};

class KloyCoverageStep extends WizardStep {
  template() {
    return html` ${this.header("c.title", "c.sub")}
      <div class="switch" role="group" data-i18n-aria-label="r.freq">
        ${FREQUENCIES.map((freq) => text(`c.${freq}`, "button", { type: "button", "data-freq": freq, "aria-pressed": "false" }))}
      </div>
      <div class="offers"></div>
      <div class="totalbar" aria-live="polite"></div>
      <p class="muted coverage__note"></p>`;
  }

  mounted() {
    this.addEventListener("click", (event) => {
      const freq = event.target.closest("[data-freq]")?.dataset.freq;
      const pkg = event.target.closest("[data-pick]")?.dataset.pick;
      if (freq) this.emit("coverage-change", { freq });
      else if (pkg) this.emit("coverage-change", { pkg });
    });
    this.addEventListener("change", (event) => {
      const input = event.target.closest("input[data-pkg]");
      if (input)
        this.emit("coverage-change", {
          pkg: input.dataset.pkg,
          option: input.value,
          checked: input.checked,
        });
    });
  }

  update(state) {
    this.$$("[data-freq]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.freq === state.freq)),
    );
    const offers = this.$(".offers");
    const restoreFocus = this.#focusSelector();

    if (!state.quote) {
      offers.innerHTML = String(emptyState({ body: "c.empty" }));
      this.$(".totalbar").replaceChildren();
      this.$(".coverage__note").textContent = "";
      return;
    }

    offers.innerHTML = String(
      html`${state.quote.packages.map((pkg) => offerCard(pkg, state))}`,
    );
    if (restoreFocus) this.$(restoreFocus)?.focus();

    const amount = totalPremium(state);
    this.$(".totalbar").innerHTML = String(
      amount === null
        ? html`<span>${t("c.none")}</span>`
        : html`<span>${t("c.total")}</span
            ><span
              ><strong>${formatMoney(amount)}</strong> ${per(state.freq)}</span
            >`,
    );
    this.$(".coverage__note").textContent =
      state.freq === "monthly" ? t("c.note") : "";
  }

  // Re-rendering replaces the offers; remember which control had focus so keyboard users keep their place.
  #focusSelector() {
    const active = document.activeElement;
    if (!active || !this.$(".offers").contains(active)) return null;
    if (active.dataset.pick) return `[data-pick="${active.dataset.pick}"]`;
    if (active.dataset.pkg)
      return `input[data-pkg="${active.dataset.pkg}"][value="${active.value}"]`;
    return null;
  }
}

define("kloy-coverage-step", KloyCoverageStep);
