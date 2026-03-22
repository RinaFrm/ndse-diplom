const { User } = require("./user.model");

async function create(data) {
  return await User.create(data);
}

async function findById(id) {
  return await User.findById(id).exec();
}

async function findByEmail(email) {
  if (typeof email !== "string") {
    throw new TypeError("email must be a string");
  }

  return await User.findOne({ email: email.trim().toLowerCase() });
}

async function listPublic() {
  const users = await User.find({}, { name: 1 }).exec();
  return users.map((u) => ({ id: String(u._id), name: u.name }));
}

module.exports = { create, findById, findByEmail, listPublic };
