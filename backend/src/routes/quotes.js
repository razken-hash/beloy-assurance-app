// POST /v1/quotes – validates vehicle + driver, applies eligibility, returns the quote template.
const { PROGRAM } = require("../config");
const { sendError } = require("../lib/http");
const { isIsoDate, yearsSince } = require("../lib/dates");
const PARKING = ["garage", "driveway", "street"];
const CHARGING = ["home", "work", "public"];

function isValidVehicle(v, models) {
  return (
    models.includes(v.model_code) &&
    Number.isInteger(v.list_price) &&
    v.list_price > 0 &&
    isIsoDate(v.delivery_date) &&
    new Date(v.delivery_date) > new Date()
  );
}

function isValidDriver(d) {
  return (
    isIsoDate(d.birth_date) &&
    yearsSince(d.birth_date) >= 18 &&
    isIsoDate(d.licence_since) &&
    Number.isInteger(d.claims_3y) &&
    d.claims_3y >= 0 &&
    Number.isInteger(d.annual_km) &&
    d.annual_km >= 0 &&
    /^\d{5}$/.test(d.postcode || "") &&
    PARKING.includes(d.parking) &&
    CHARGING.includes(d.charging)
  );
}
const isEligible = (d) => yearsSince(d.licence_since) >= 2 && d.claims_3y <= 2;
module.exports = (db) => (req, res) => {
  const body = req.body || {};
  const vehicle = body.vehicle || {};
  const driver = body.driver || {};
  if (
    body.program !== PROGRAM ||
    !isValidVehicle(vehicle, db().get("models").value()) ||
    !isValidDriver(driver)
  ) {
    return sendError(
      res,
      400,
      "invalid_request",
      "A field is missing, malformed or out of range",
    );
  }
  if (!isEligible(driver)) {
    return sendError(
      res,
      422,
      "driver_ineligible",
      "Licence held under two years, or more than two claims",
    );
  }
  const quote = db().get("quoteResponse").value();
  db()
    .get("quotes")
    .remove({
      quote_id: quote.quote_id,
    })
    .write();
  db()
    .get("quotes")
    .push({
      ...quote,
      delivery_date: vehicle.delivery_date,
    })
    .write();
  res.status(201).json(quote);
};
