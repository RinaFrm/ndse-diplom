const express = require("express");
const bcrypt = require("bcryptjs");
const passport = require("passport");

const Users = require("../modules/users");
const { isEmail, isPhone, normalizeEmail, normalizePhone } = require("../utils/validators");

function createAuthRouter() {
  const router = express.Router();

  router.post("/signup", async (req, res) => {
    try {
      const { email, password, name, contactPhone } = req.body ?? {};

      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({ status: "error", error: "email обязателен" });
      }
      if (!isEmail(email)) {
        return res.status(400).json({ status: "error", error: "email некорректен" });
      }
      if (typeof password !== "string" || !password) {
        return res.status(400).json({ status: "error", error: "password обязателен" });
      }
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ status: "error", error: "name обязателен" });
      }

      if (contactPhone !== undefined && contactPhone !== null && String(contactPhone).trim()) {
        if (!isPhone(String(contactPhone))) {
          return res.status(400).json({ status: "error", error: "contactPhone некорректен" });
        }
      }

      const normalizedEmail = normalizeEmail(email);
      const passwordHash = await bcrypt.hash(password, 10);
      const phone = String(contactPhone ?? "").trim() ? normalizePhone(String(contactPhone)) : undefined;

      const user = await Users.create({
        email: normalizedEmail,
        passwordHash,
        name: name.trim(),
        contactPhone: phone
      });

      return res.json({
        status: "ok",
        data: {
          id: String(user._id),
          email: user.email,
          name: user.name,
          contactPhone: user.contactPhone
        }
      });
    } catch (err) {
      if (err && err.code === 11000) {
        return res.status(409).json({ status: "error", error: "email занят" });
      }
      return res.status(500).json({ status: "error", error: "внутренняя ошибка" });
    }
  });

  router.post("/signin", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ status: "error", error: info?.message || "Неверный логин или пароль" });
      }

      req.logIn(user, (loginErr) => {
        if (loginErr) return next(loginErr);
        return res.json({
          status: "ok",
          data: {
            id: String(user._id),
            email: user.email,
            name: user.name,
            contactPhone: user.contactPhone
          }
        });
      });
    })(req, res, next);
  });

  return router;
}

module.exports = { createAuthRouter };
