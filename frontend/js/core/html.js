// Tiny safe templating: html`<p>${value}</p>` escapes every interpolation unless it is itself
// an html`` result (or raw()). Arrays are joined, and null / undefined / false render nothing.
class SafeHtml {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);

function renderValue(value) {
  if (value === null || value === undefined || value === false) return "";
  if (Array.isArray(value)) return value.map(renderValue).join("");
  if (value instanceof SafeHtml) return value.value;
  return escapeHtml(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((value, i) => {
    out += renderValue(value) + strings[i + 1];
  });
  return new SafeHtml(out);
}

/** Marks trusted markup as safe. Never pass user or API data to it. */
export const raw = (markup) => new SafeHtml(String(markup));

/** Renders an attribute map: { disabled: true, 'data-x': 1, hidden: false } → ` disabled data-x="1"`. */
export function attrs(map = {}) {
  return raw(
    Object.entries(map)
      .filter(
        ([, value]) => value !== undefined && value !== null && value !== false,
      )
      .map(([name, value]) =>
        value === true ? ` ${name}` : ` ${name}="${escapeHtml(value)}"`,
      )
      .join(""),
  );
}
