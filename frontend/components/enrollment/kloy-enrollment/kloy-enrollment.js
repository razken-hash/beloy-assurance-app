// <kloy-enrollment> – the six-step enrollment wizard. Owns the flow state and API calls;
// steps render from state and report user intent through events.
//
// Rules kept from the brief:
// - Changing vehicle or driver answers re-quotes and clears the package choice.
// - After the contract is issued, Previous disappears so the policy cannot be re-issued.
// - A forward swipe never submits the contract.
import "../../ui/kloy-progress/kloy-progress.js";
import "../../ui/kloy-notice/kloy-notice.js";
import "../../ui/kloy-wizard-actions/kloy-wizard-actions.js";
import "../kloy-vehicle-step/kloy-vehicle-step.js";
import "../kloy-driver-step/kloy-driver-step.js";
import "../kloy-coverage-step/kloy-coverage-step.js";
import "../kloy-review-step/kloy-review-step.js";
import "../kloy-payment-step/kloy-payment-step.js";
import "../kloy-confirmation-step/kloy-confirmation-step.js";
import { KloyElement, define } from "../../../js/core/kloy-element.js";
import { html } from "../../../js/core/html.js";
import { CONFIG } from "../../../js/core/config.js";
import { api } from "../../../js/core/api.js";
import {
  createState,
  resetApplication,
  selectPackage,
  toggleOption,
  totalPremium,
  chosenOptions,
  selectedPackage,
} from "./enrollment-state.js";

const STEP = Object.freeze({
  VEHICLE: 0,
  DRIVER: 1,
  COVER: 2,
  REVIEW: 3,
  PAYMENT: 4,
  CONFIRMATION: 5,
});
const SWIPE_MIN_PX = 60;

class KloyEnrollment extends KloyElement {
  state = createState();

  template() {
    return html` <div class="card">
      <kloy-progress></kloy-progress>
      <div class="viewport">
        <div class="track">
          <kloy-vehicle-step class="panel"></kloy-vehicle-step>
          <kloy-driver-step class="panel"></kloy-driver-step>
          <kloy-coverage-step class="panel"></kloy-coverage-step>
          <kloy-review-step class="panel"></kloy-review-step>
          <kloy-payment-step class="panel"></kloy-payment-step>
          <kloy-confirmation-step class="panel"></kloy-confirmation-step>
        </div>
      </div>
      <kloy-notice></kloy-notice>
      <kloy-wizard-actions></kloy-wizard-actions>
    </div>`;
  }

  mounted() {
    this.progress = this.$("kloy-progress");
    this.viewport = this.$(".viewport");
    this.track = this.$(".track");
    this.panels = this.$$(".panel");
    this.notice = this.$("kloy-notice");
    this.actions = this.$("kloy-wizard-actions");

    this.addEventListener("wizard-next", () => this.next());
    this.addEventListener("wizard-prev", () => this.prev());
    this.addEventListener("coverage-change", (event) =>
      this.onCoverageChange(event.detail),
    );
    this.addEventListener("notice-action", (event) =>
      this.onNoticeAction(event.detail.key),
    );
    this.addEventListener("notice-change", () => this.fit());
    this.addEventListener("enrollment-restart", () => this.restart());
    this.initSwipe();

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => this.fit());
      this.panels.forEach((panel) => observer.observe(panel));
    }
    this.go(STEP.VEHICLE, { scroll: false, focus: false });
  }

  // Dynamic text (prices, dates, summaries) is locale-formatted, so re-render on language change.
  localize() {
    this.render();
  }

  // ---------------------------------------------------------------- rendering

  render() {
    this.panels.forEach((panel) => panel.update(this.state));
    this.refreshActions();
    this.fit();
  }

  refreshActions() {
    const { step, busy } = this.state;
    this.actions.set({
      prev: step > STEP.VEHICLE && step < STEP.PAYMENT,
      next: step < STEP.CONFIRMATION,
      nextLabel: CONFIG.STEPS[step].next,
      loading: busy,
      disabled:
        busy || (step === STEP.COVER && totalPremium(this.state) === null),
    });
  }

  /** Sizes the viewport to the active panel so the card doesn't keep the tallest panel's height. */
  fit() {
    const panel = this.panels[this.state.step];
    if (panel) this.viewport.style.height = `${panel.offsetHeight}px`;
  }

  setBusy(busy) {
    this.state.busy = busy;
    this.viewport.classList.toggle("is-busy", busy);
    this.viewport.setAttribute("aria-busy", String(busy));
    this.refreshActions();
  }

  // ---------------------------------------------------------------- navigation

  go(step, { scroll = true, focus = true } = {}) {
    this.state.step = step;
    this.notice.clear();
    this.track.style.transform = `translateX(-${step * 100}%)`;
    this.panels.forEach((panel, i) => {
      panel.inert = i !== step;
      panel.setAttribute("aria-hidden", String(i !== step));
    });
    this.progress.setStep(step);
    this.render();
    if (focus)
      this.panels[step]
        .querySelector(".panel__title")
        ?.focus({ preventScroll: true });
    if (scroll)
      this.progress.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  prev() {
    if (!this.state.busy && this.actions.prevVisible)
      this.go(this.state.step - 1);
  }

  async next() {
    const { step, busy } = this.state;
    if (busy) return;
    const panel = this.panels[step];
    if (!panel.validate()) {
      panel.focusInvalid();
      this.fit();
      return;
    }
    if (step === STEP.DRIVER) return this.requote();
    if (step === STEP.REVIEW) return this.issue();
    if (step === STEP.COVER && totalPremium(this.state) === null) return;
    this.go(step + 1);
  }

  restart() {
    resetApplication(this.state);
    this.panels[STEP.REVIEW].reset();
    this.go(STEP.VEHICLE);
  }

  // ---------------------------------------------------------------- user intents

  onCoverageChange({ freq, pkg, option, checked }) {
    if (freq) this.state.freq = freq;
    else if (option) toggleOption(this.state, pkg, option, checked);
    else if (pkg) selectPackage(this.state, pkg);
    this.render();
  }

  onNoticeAction(key) {
    if (key === "ineligible") return this.go(STEP.DRIVER);
    if (key === "expired") {
      this.state.quoteKey = ""; // force a fresh quote with the same answers
      this.go(STEP.DRIVER, { scroll: false });
      return this.next();
    }
    if (key === "generic") return this.next(); // "Try again"
  }

  // ---------------------------------------------------------------- API

  async requote() {
    const vehicle = this.panels[STEP.VEHICLE].read();
    const driver = this.panels[STEP.DRIVER].read();
    const key = JSON.stringify([vehicle, driver]);
    Object.assign(this.state, { vehicle, driver });

    // Same answers as the current quote: keep it and the customer's package choice.
    if (this.state.quote && this.state.quoteKey === key)
      return this.go(STEP.COVER);

    this.setBusy(true);
    try {
      const quote = await api.createQuote(vehicle, driver);
      Object.assign(this.state, {
        quote,
        quoteKey: key,
        pkg: null,
        contract: null,
      });
      this.state.opts.clear();
      this.setBusy(false);
      this.go(STEP.COVER);
    } catch (error) {
      Object.assign(this.state, { quote: null, quoteKey: "" });
      this.setBusy(false);
      this.notice.show(error.key);
    }
  }

  async issue() {
    const pkg = selectedPackage(this.state);
    if (!pkg || !this.state.quote) return;
    const review = this.panels[STEP.REVIEW];
    const body = {
      quote_id: this.state.quote.quote_id,
      package_id: pkg.id,
      options: chosenOptions(this.state).map((o) => o.code),
      frequency: this.state.freq,
      holder: review.readHolder(),
      consents: review.readConsents(),
    };
    this.setBusy(true);
    try {
      this.state.contract = await api.issueContract(body);
      this.setBusy(false);
      this.go(STEP.PAYMENT);
    } catch (error) {
      this.setBusy(false);
      this.notice.show(error.key);
    }
  }

  // ---------------------------------------------------------------- touch

  initSwipe() {
    let start = null;
    this.viewport.addEventListener(
      "touchstart",
      (event) => {
        const touch = event.touches[0];
        start = { x: touch.clientX, y: touch.clientY };
      },
      { passive: true },
    );
    this.viewport.addEventListener(
      "touchend",
      (event) => {
        if (!start || this.state.busy) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.x;
        const dy = touch.clientY - start.y;
        start = null;
        if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5)
          return; // tap or vertical scroll
        if (
          dx < 0 &&
          this.state.step !== STEP.REVIEW &&
          this.actions.nextVisible
        )
          this.next();
        else if (dx > 0) this.prev();
      },
      { passive: true },
    );
  }
}

define("kloy-enrollment", KloyEnrollment);
