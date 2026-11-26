// Entry point: `npm start` from the project root.
const { createApp } = require("./src/app");
const { PORT, HOST } = require("./src/config");

createApp().listen(PORT, HOST, () =>
  console.log(`kLoy on http://${HOST}:${PORT}`),
);
