const mongoose = require("mongoose");

async function connectMongo(mongoUrl) {
  await mongoose.connect(mongoUrl);
}

module.exports = { connectMongo };
