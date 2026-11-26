// Error envelope shared by every route: { error: { code, message, request_id } }.
const requestId = () => "req_" + Math.random().toString(16).slice(2, 10);

function sendError(res, status, code, message) {
  return res.status(status).json({
    error: {
      code,
      message,
      request_id: requestId(),
    },
  });
}
const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim() !== "";
module.exports = {
  sendError,
  isNonEmptyString,
};
