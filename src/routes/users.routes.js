const express = require("express");

const Users = require("../modules/users");

function createUsersRouter() {
  const router = express.Router();

  router.get("/users", async (req, res) => {
    try {
      const users = await Users.listPublic();
      return res.json({ status: "ok", data: users });
    } catch {
      return res.status(500).json({ status: "error", error: "внутренняя ошибка" });
    }
  });

  return router;
}

module.exports = { createUsersRouter };

