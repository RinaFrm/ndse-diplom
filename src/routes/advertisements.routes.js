const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("node:path");

const Ads = require("../modules/ads");
const Users = require("../modules/users");
const { ensureAuthenticated } = require("../middlewares/ensure-authenticated");
const { ensureDir, uploadsRoot } = require("../uploads/storage");

function toObjectId(value) {
  if (!value) return null;
  if (value instanceof mongoose.Types.ObjectId) return value;
  if (typeof value === "string" && mongoose.Types.ObjectId.isValid(value)) {
    return new mongoose.Types.ObjectId(value);
  }
  return null;
}

function pickTags(value) {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return undefined;
}

async function buildUserMap(userIds) {
  const ids = Array.from(new Set(userIds.map(String))).map((id) => toObjectId(id)).filter(Boolean);
  if (ids.length === 0) return new Map();

  const users = await Promise.all(ids.map((id) => Users.findById(id)));
  const map = new Map();
  for (const u of users) {
    if (u) map.set(String(u._id), { id: String(u._id), name: u.name });
  }
  return map;
}

function toAdDto(ad, user) {
  return {
    id: String(ad._id),
    shortTitle: ad.shortText,
    description: ad.description,
    images: ad.images ?? [],
    user: user ?? { id: String(ad.userId), name: "" },
    createdAt: ad.createdAt
  };
}

function createAdvertisementsRouter() {
  const router = express.Router();

  const upload = multer({
    storage: multer.diskStorage({
      destination(req, file, cb) {
        const userId = String(req.user?._id ?? "");
        const dir = path.join(uploadsRoot(), userId);
        ensureDir(dir);
        cb(null, dir);
      },
      filename(req, file, cb) {
        const safeBase = path
          .basename(file.originalname)
          .replace(/[^a-zA-Z0-9._-]+/g, "_")
          .slice(0, 120);
        const name = `${Date.now()}_${safeBase || "file"}`;
        cb(null, name);
      }
    })
  });

  router.get("/advertisements", async (req, res) => {
    try {
      const { shortText, description, userId } = req.query ?? {};
      const tags = pickTags(req.query?.tags);

      const params = {};
      if (typeof shortText === "string") params.shortText = shortText;
      if (typeof description === "string") params.description = description;
      const userObjectId = toObjectId(typeof userId === "string" ? userId : "");
      if (userObjectId) params.userId = userObjectId;
      if (tags) params.tags = tags;

      const ads = await Ads.find(params);
      const userMap = await buildUserMap(ads.map((a) => a.userId));

      return res.json({
        status: "ok",
        data: ads.map((a) => toAdDto(a, userMap.get(String(a.userId))))
      });
    } catch (err) {
      return res.status(500).json({ status: "error", error: "внутренняя ошибка" });
    }
  });

  router.post(
    "/advertisements",
    ensureAuthenticated,
    upload.array("images"),
    async (req, res) => {
      try {
        const { shortTitle, description } = req.body ?? {};

        if (typeof shortTitle !== "string" || !shortTitle.trim()) {
          return res.status(400).json({ status: "error", error: "shortTitle обязателен" });
        }

        const files = Array.isArray(req.files) ? req.files : [];
        const userId = req.user._id;
        const images = files
          .filter((f) => f && typeof f === "object" && typeof f.filename === "string")
          .map((f) => `/uploads/${String(userId)}/${f.filename}`);

        const ad = await Ads.create({
          shortText: shortTitle.trim(),
          description: typeof description === "string" && description.trim() ? description.trim() : undefined,
          images: images.length ? images : undefined,
          userId,
          isDeleted: false
        });

        const user = await Users.findById(userId);

        return res.json({ status: "ok", data: [toAdDto(ad, user ? { id: String(user._id), name: user.name } : undefined)] });
      } catch (err) {
        return res.status(500).json({ status: "error", error: "внутренняя ошибка" });
      }
    }
  );

  router.delete("/advertisements/:id", ensureAuthenticated, async (req, res) => {
    try {
      const ad = await Ads.findById(req.params.id);
      if (!ad) {
        return res.status(404).json({ status: "error", error: "объявление не найдено" });
      }

      if (String(ad.userId) !== String(req.user._id)) {
        return res.status(403).json({ status: "error", error: "нет прав" });
      }

      await Ads.remove(ad._id);
      return res.json({ status: "ok", data: { id: String(ad._id) } });
    } catch (err) {
      return res.status(500).json({ status: "error", error: "внутренняя ошибка" });
    }
  });

  router.get("/advertisements/:id", async (req, res) => {
    try {
      const ad = await Ads.findById(req.params.id);
      if (!ad) {
        return res.status(404).json({ status: "error", error: "объявление не найдено" });
      }

      const user = await Users.findById(ad.userId);

      return res.json({
        status: "ok",
        data: toAdDto(ad, user ? { id: String(user._id), name: user.name } : undefined)
      });
    } catch (err) {
      return res.status(500).json({ status: "error", error: "внутренняя ошибка" });
    }
  });

  return router;
}

module.exports = { createAdvertisementsRouter };

