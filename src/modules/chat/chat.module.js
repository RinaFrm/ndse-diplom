const mongoose = require("mongoose");
const { Chat } = require("./chat.model");
const { chatEvents } = require("./chat.events");

function normalizePair(users) {
  if (!Array.isArray(users) || users.length !== 2) {
    throw new TypeError("users must be [ObjectId, ObjectId]");
  }
  const [a, b] = users;
  if (!a || !b) throw new TypeError("users must be [ObjectId, ObjectId]");
  return [a, b];
}

async function find(users) {
  const [a, b] = normalizePair(users);
  return await Chat.findOne({ users: { $all: [a, b] } }).exec();
}

async function findById(id) {
  const _id = typeof id === "string" ? id : id instanceof mongoose.Types.ObjectId ? id : null;
  if (!_id) {
    throw new TypeError("id must be an ObjectId");
  }
  return await Chat.findById(_id).exec();
}

async function sendMessage(data) {
  if (!data || typeof data !== "object") {
    throw new TypeError("data must be an object");
  }
  const { author, receiver, text } = data;
  if (!author || !receiver || typeof text !== "string" || !text.trim()) {
    throw new TypeError("author, receiver, text are required");
  }

  const now = new Date();
  const message = {
    _id: new mongoose.Types.ObjectId(),
    author,
    sentAt: now,
    text: text.trim()
  };

  let chat = await Chat.findOne({ users: { $all: [author, receiver] } }).exec();
  if (!chat) {
    chat = await Chat.create({ users: [author, receiver], createdAt: now, messages: [message] });
  } else {
    chat.messages = Array.isArray(chat.messages) ? chat.messages : [];
    chat.messages.push(message);
    await chat.save();
  }

  chatEvents.emit("message", { chatId: chat._id, message });

  return message;
}

function subscribe(callback) {
  if (typeof callback !== "function") {
    throw new TypeError("callback must be a function");
  }

  const handler = (data) => callback(data);
  chatEvents.on("message", handler);
  return () => chatEvents.off("message", handler);
}

async function getHistory(id) {
  const _id = typeof id === "string" ? id : id instanceof mongoose.Types.ObjectId ? id : null;
  if (!_id) {
    throw new TypeError("id must be an ObjectId");
  }

  const chat = await Chat.findById(_id).exec();
  if (!chat) return [];
  return Array.isArray(chat.messages) ? chat.messages : [];
}

module.exports = { find, findById, sendMessage, subscribe, getHistory };
