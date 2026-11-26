// Builds the JSON Server app: static frontend + the /v1 adapter + the default json-server router.
const jsonServer = require("json-server");
const config = require("./config");
const { sendError } = require("./lib/http");
const createQuote = require("./routes/quotes");
const createContract = require("./routes/contracts");

/**
 * @param {object} [options]
 * @param {string|object} [options.db] Path to a JSON file, or an in-memory object (used by tests).
 */
function createApp({ db = config.DB_FILE } = {}) {
  const app = jsonServer.create();
  const router = jsonServer.router(db);
  const getDb = () => router.db;

  app.use(
    jsonServer.defaults({
      static: config.FRONTEND_DIR,
      logger: process.env.NODE_ENV !== "test",
    }),
  );
  app.use(jsonServer.bodyParser);

  app.use("/v1", (req, res, next) => {
    if (req.headers["x-program"] !== config.PROGRAM) {
      return sendError(
        res,
        400,
        "invalid_request",
        "Missing or unknown x-program header",
      );
    }
    if (req.headers["x-force-error"] === "500") {
      return sendError(res, 500, "internal_error", "Forced failure");
    }
    next();
  });

  app.post("/v1/quotes", createQuote(getDb));
  app.post("/v1/contracts", createContract(getDb));
  app.use(router);
  return app;
}

module.exports = { createApp };
