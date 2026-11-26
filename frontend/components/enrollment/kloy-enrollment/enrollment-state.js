// Enrollment state and pure selectors (no DOM).
export function createState() {
  return {
    step: 0,
    vehicle: null, // last submitted vehicle answers
    driver: null, // last submitted driver answers
    quote: null,
    quoteKey: "", // answers the current quote was computed for
    freq: "annual",
    pkg: null,
    opts: new Set(),
    contract: null,
    busy: false,
  };
}

export function resetApplication(state) {
  Object.assign(state, {
    quote: null,
    quoteKey: "",
    pkg: null,
    contract: null,
    freq: "annual",
  });
  state.opts.clear();
}

export const selectedPackage = (state) =>
  state.quote?.packages.find((p) => p.id === state.pkg) ?? null;

/** Add-ons the customer chose that aren't already included in the package. */
export function chosenOptions(state) {
  const pkg = selectedPackage(state);
  return pkg
    ? pkg.options.filter((o) => !o.included && state.opts.has(o.code))
    : [];
}

/** Premium for the selected frequency in minor units, or null when no package is selected. */
export function totalPremium(state) {
  const pkg = selectedPackage(state);
  if (!pkg) return null;
  return (
    pkg.price[state.freq] +
    chosenOptions(state).reduce((sum, o) => sum + o.price[state.freq], 0)
  );
}

/** Selects a package; switching package drops add-ons chosen for the previous one. */
export function selectPackage(state, id) {
  if (state.pkg === id) return;
  state.pkg = id;
  state.opts.clear();
}

export function toggleOption(state, pkgId, code, checked) {
  selectPackage(state, pkgId);
  if (checked) state.opts.add(code);
  else state.opts.delete(code);
}
