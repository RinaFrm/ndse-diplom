const express = require("express");
const passport = require("passport");
const { createAuthRouter } = require("./routes/auth.routes");
const { createAdvertisementsRouter } = require("./routes/advertisements.routes");
const { createUsersRouter } = require("./routes/users.routes");
const config = require("./config");
const { configurePassport } = require("./auth/passport");
const { createSessionMiddleware } = require("./auth/session");
const { uploadsRoot } = require("./uploads/storage");

function createApp(sessionMiddleware) {
  const app = express();

  app.use(express.json());

  const sessionMw = sessionMiddleware ?? createSessionMiddleware(config.session.secret);
  app.use(sessionMw);

  configurePassport();
  app.use(passport.initialize());
  app.use(passport.session());

  app.use("/uploads", express.static(uploadsRoot()));

  app.use("/api", createAuthRouter());
  app.use("/api", createAdvertisementsRouter());
  app.use("/api", createUsersRouter());

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}

module.exports = { createApp };
