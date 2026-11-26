// Reusable, stateless UI building blocks rendered to HTML strings (safe via html``).
// Each translated label is rendered with its text AND a data-i18n key, so it is correct on first
// render and re-translates itself on language change without a re-render.
import { html, attrs } from "../core/html.js";
import { t } from "../core/i18n.js";

/** Translated text node: <span data-i18n="key">…</span> (or another tag). */
export const text = (key, tag = "span", extra = {}) =>
  html`<${tag}${attrs({ ...extra, "data-i18n": key })}>${t(key)}</${tag}>`;

/** Font Awesome icon, hidden from assistive tech. */
export const icon = (name, { variant = "solid", className = "" } = {}) =>
  html`<i
    class="fa-${variant} ${name}${className ? " " + className : ""}"
    aria-hidden="true"
  ></i>`;

/**
 * Button.
 * @param {object} o
 * @param {string} o.label        i18n key
 * @param {'primary'|'secondary'} [o.variant]
 * @param {string} [o.icon]       leading icon
 * @param {string} [o.iconEnd]    trailing icon
 * @param {object} [o.attrs]      extra attributes (data-*, aria-*, id…)
 */
export const button = ({
  label,
  variant = "primary",
  icon: lead,
  iconEnd,
  attrs: extra = {},
}) => html`
	<button${attrs({ type: "button", ...extra, class: `btn btn--${variant}${extra.class ? " " + extra.class : ""}` })}>
		${lead && icon(lead)}
		${text(label)}
		${iconEnd && icon(iconEnd)}
	</button>`;

/** Checkbox with a translated label. */
export const checkbox = ({ id, label, checked = false }) =>
  html` <label class="check" for="${id}">
    <input type="checkbox" ${attrs({ id, name: id, checked })} />
    ${text(label)}
  </label>`;

/**
 * Notice / callout.
 * @param {object} o
 * @param {'info'|'error'} [o.tone]
 * @param {string} [o.title]   i18n key
 * @param {string} o.body      i18n key
 * @param {object} [o.action]  button options (see button())
 */
export const notice = ({ tone = "info", title, body, action }) =>
  html` <div
    class="notice notice--${tone}"
    role="${tone === "error" ? "alert" : "status"}"
  >
    ${icon(tone === "error" ? "fa-circle-exclamation" : "fa-circle-info")}
    <div class="notice__content">
      ${title && text(title, "h3")} ${text(body, "p")}
    </div>
    ${action && button({ variant: "secondary", iconEnd: "fa-arrow-right", ...action })}
  </div>`;

/** Definition list of [label, value] rows (already translated / formatted). */
export const definitionList = (rows) =>
  html` <dl class="deflist">
    ${rows.map(
      ([label, value]) =>
        html`<div class="deflist__row">
          <dt>${label}</dt>
          <dd>${value}</dd>
        </div>`,
    )}
  </dl>`;

/** Summary card: titled box with an icon and a definition list. */
export const summaryCard = ({ title, icon: name, rows }) =>
  html` <section class="sum">
    <h3>${icon(name)} ${title}</h3>
    ${definitionList(rows)}
  </section>`;

/** Empty-state placeholder. */
export const emptyState = ({ icon: name = "fa-shield-halved", body }) =>
  html` <p class="empty">${icon(name)} ${text(body)}</p>`;
