// Local-date helpers for form fields (`YYYY-MM-DD`).
const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;

export function toIsoDate(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const today = () => toIsoDate();

export function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return toIsoDate(date);
}

export const yearsSince = (iso) => (Date.now() - new Date(iso)) / YEAR_MS;
