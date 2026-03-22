const mongoose = require("mongoose");
const { Advertisement } = require("./advertisement.model");

function toRegex(value) {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  return new RegExp(v, "i");
}

async function find(params = {}) {
  const query = { isDeleted: false };

  const shortTextRegex = toRegex(params.shortText);
  if (shortTextRegex) query.shortText = shortTextRegex;

  const descriptionRegex = toRegex(params.description);
  if (descriptionRegex) query.description = descriptionRegex;

  if (params.userId) query.userId = params.userId;

  if (Array.isArray(params.tags) && params.tags.length > 0) {
    const tags = params.tags.filter((t) => typeof t === "string" && t.trim()).map((t) => t.trim());
    if (tags.length > 0) query.tags = { $all: tags };
  }

  return await Advertisement.find(query).exec();
}

async function create(data) {
  return await Advertisement.create(data);
}

async function findById(id) {
  const _id = typeof id === "string" ? id : id instanceof mongoose.Types.ObjectId ? id : null;
  if (!_id) {
    throw new TypeError("id must be a string or ObjectId");
  }

  return await Advertisement.findOne({ _id, isDeleted: false }).exec();
}

async function remove(id) {
  const _id = typeof id === "string" ? id : id instanceof mongoose.Types.ObjectId ? id : null;
  if (!_id) {
    throw new TypeError("id must be a string or ObjectId");
  }

  return await Advertisement.findByIdAndUpdate(
    _id,
    { $set: { isDeleted: true } },
    { new: true }
  ).exec();
}

module.exports = { find, findById, create, remove };
