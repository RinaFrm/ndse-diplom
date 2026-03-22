const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    sentAt: { type: Date, required: true },
    text: { type: String, required: true, trim: true },
    readAt: { type: Date, required: false }
  },
  { _id: true }
);

const chatSchema = new mongoose.Schema(
  {
    users: {
      type: [mongoose.Schema.Types.ObjectId],
      required: true,
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.length === 2;
        }
      },
      index: true
    },
    messages: { type: [messageSchema], required: false, default: undefined }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);

module.exports = { Chat };
