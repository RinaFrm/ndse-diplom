const session = require("express-session");

function createSessionMiddleware(secret) {
  return session({
    secret,
    resave: false,
    saveUninitialized: false
  });
}

module.exports = { createSessionMiddleware };

