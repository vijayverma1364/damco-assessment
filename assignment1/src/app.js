const express = require("express");
const usersRouter = require("./routes/users");

function createApp() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.use("/", usersRouter);

  // Generic error handler (keeps error responses consistent)
  app.use((err, req, res, next) => {
    // eslint-disable-line no-unused-vars
    console.error(err);
    res.status(500).json({ msg: "Internal server error" });
  });

  return app;
}

module.exports = { createApp };

