const mongoose = require("mongoose");

const advertisementSchema = new mongoose.Schema(
  {
    shortText: { type: String, required: true, trim: true },
    description: { type: String, required: false, trim: true },
    images: { type: [String], required: false, default: undefined },
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    tags: { type: [String], required: false, default: undefined },
    isDeleted: { type: Boolean, required: true, default: false, index: true }
  },
  { timestamps: true }
);

const Advertisement =
  mongoose.models.Advertisement || mongoose.model("Advertisement", advertisementSchema);

module.exports = { Advertisement };
