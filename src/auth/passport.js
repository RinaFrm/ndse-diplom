const passport = require("passport");
const { Strategy: LocalStrategy } = require("passport-local");
const bcrypt = require("bcryptjs");

const Users = require("../modules/users");

function configurePassport() {
  passport.use(
    new LocalStrategy(
      { usernameField: "email", passwordField: "password", session: true },
      async (email, password, done) => {
        try {
          if (typeof email !== "string" || typeof password !== "string") {
            return done(null, false, { message: "Неверный логин или пароль" });
          }

          const user = await Users.findByEmail(email);
          if (!user) {
            return done(null, false, { message: "Неверный логин или пароль" });
          }

          const ok = await bcrypt.compare(password, user.passwordHash);
          if (!ok) {
            return done(null, false, { message: "Неверный логин или пароль" });
          }

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user, done) => done(null, String(user._id)));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await Users.findById(id);
      if (!user) return done(null, false);
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  });
}

module.exports = { configurePassport };

