// Date helpers. All dates are ISO `YYYY-MM-DD` strings handled in UTC.
const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
const isIsoDate = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value));
const yearsSince = (iso) => (Date.now() - new Date(iso)) / YEAR_MS;

function addDays(iso, days) {
  const date = new Date(iso + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
// One-year policy period: starts on `iso`, ends the day before the anniversary.
const policyEnd = (iso) =>
  addDays(
    iso.replace(/^\d{4}/, (year) => String(+year + 1)),
    -1,
  );
module.exports = {
  isIsoDate,
  yearsSince,
  addDays,
  policyEnd,
};
