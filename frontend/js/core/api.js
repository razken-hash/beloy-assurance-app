// API client. Every failure becomes an ApiError whose `key` is a customer-facing message key
// (err.<key>.title / body / action). Codes and raw responses go to the console only.
import { CONFIG } from "./config.js";

const ERROR_KEYS = Object.freeze({
  driver_ineligible: "ineligible",
  quote_expired: "expired",
  quote_not_found: "expired",
  consent_required: "consent",
  invalid_request: "invalid",
});

export class ApiError extends Error {
  constructor(key, code = key) {
    super(code);
    this.name = "ApiError";
    this.key = key;
    this.code = code;
  }
}

async function post(path, body) {
  let response;
  try {
    response = await fetch(CONFIG.API_BASE + path, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-program": CONFIG.PROGRAM,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error("[api]", path, error);
    throw new ApiError("generic", "network_error");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("[api]", path, response.status, data);
    const code = data?.error?.code;
    throw new ApiError(ERROR_KEYS[code] ?? "generic", code);
  }
  return data;
}

export const api = {
  createQuote: (vehicle, driver) =>
    post("/v1/quotes", { program: CONFIG.PROGRAM, vehicle, driver }),
  issueContract: (body) => post("/v1/contracts", body),
};
