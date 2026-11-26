// The only formatters. Money in = integer minor units. Locale follows the active language.
import { CONFIG } from "./config.js";
import { i18n } from "./i18n.js";

export const formatMoney = (minor) =>
  new Intl.NumberFormat(i18n.locale, {
    style: "currency",
    currency: CONFIG.CURRENCY,
  }).format(minor / 100);

export const formatDate = (iso) =>
  new Intl.DateTimeFormat(i18n.locale, { dateStyle: "long" }).format(
    new Date(iso + "T00:00:00"),
  );

export const formatNumber = (value) =>
  new Intl.NumberFormat(i18n.locale).format(value);

/** "123456789" → "123 456 789" (payment references). */
export const groupDigits = (value) =>
  String(value).replace(/(\d{3})(?=\d)/g, "$1 ");
