const { EventEmitter } = require("node:events");

const chatEvents = new EventEmitter();

module.exports = { chatEvents };
