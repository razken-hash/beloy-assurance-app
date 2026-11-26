// POST /v1/contracts – issues a contract from a stored quote.
// The premium is summed from the quote's package + option prices, never derived from annual ÷ 12.
const { sendError, isNonEmptyString } = require("../lib/http");
const { addDays, policyEnd } = require("../lib/dates");
const FREQUENCIES = ["annual", "monthly"];
const CONSENTS = [
  "pre_contractual_information",
  "general_conditions",
  "data_processing",
];

function isValidRequest(b) {
  const h = b.holder || {};
  return (
    isNonEmptyString(b.quote_id) &&
    isNonEmptyString(b.package_id) &&
    Array.isArray(b.options) &&
    FREQUENCIES.includes(b.frequency) &&
    isNonEmptyString(h.first_name) &&
    isNonEmptyString(h.last_name) &&
    /^\S+@\S+\.\S+$/.test(h.email || "") &&
    /^\+?\d{9,15}$/.test(h.phone || "")
  );
}
module.exports = (db) => (req, res) => {
  const body = req.body || {};
  if (!isValidRequest(body)) {
    return sendError(
      res,
      400,
      "invalid_request",
      "A field is missing, malformed or out of range",
    );
  }
  const quote = db()
    .get("quotes")
    .find({
      quote_id: body.quote_id,
    })
    .value();
  if (!quote)
    return sendError(res, 404, "quote_not_found", `No quote ${body.quote_id}`);
  if (Date.now() > new Date(quote.expires_at)) {
    return sendError(
      res,
      409,
      "quote_expired",
      `Quote ${quote.quote_id} expired at ${quote.expires_at}`,
    );
  }
  const consents = body.consents || {};
  if (!CONSENTS.every((key) => consents[key] === true)) {
    return sendError(
      res,
      422,
      "consent_required",
      "One of the three consents was not true",
    );
  }
  const pkg = quote.packages.find((p) => p.id === body.package_id);
  const chosen = pkg
    ? body.options.map((code) => pkg.options.find((o) => o.code === code))
    : [];
  if (!pkg || chosen.some((option) => !option || option.included)) {
    return sendError(res, 400, "invalid_request", "Unknown package or option");
  }
  const sum = (freq) =>
    pkg.price[freq] +
    chosen.reduce((total, option) => total + option.price[freq], 0);
  const premium = {
    annual: sum("annual"),
    monthly: sum("monthly"),
    frequency: body.frequency,
  };
  const template = db().get("contractResponse").value();
  const contract = {
    contract_id: template.contract_id,
    policy_number: template.policy_number,
    status: template.status,
    starts_on: quote.delivery_date,
    ends_on: policyEnd(quote.delivery_date),
    premium,
    payment: {
      ...template.payment,
      amount: premium[body.frequency],
      due_by: addDays(quote.delivery_date, -3),
    },
  };
  db().get("contracts").push(contract).write();
  res.status(201).json(contract);
};
