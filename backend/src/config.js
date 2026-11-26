const path = require("path");

module.exports = Object.freeze({
  PORT: Number(process.env.PORT) || 4000,
  HOST: process.env.HOST || "127.0.0.1",
  PROGRAM: "bmw-fr-ev",
  DB_FILE: path.join(__dirname, "..", "data", "db.json"),
  // The backend also serves the static frontend so one `npm start` runs everything.
  FRONTEND_DIR: path.join(__dirname, "..", "..", "frontend"),
});
