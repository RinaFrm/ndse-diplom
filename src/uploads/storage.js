const fs = require("node:fs");
const path = require("node:path");

function uploadsRoot() {
  return path.resolve(process.cwd(), "uploads");
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

module.exports = { uploadsRoot, ensureDir };

