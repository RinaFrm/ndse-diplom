function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function isEmail(value) {
  if (typeof value !== "string") return false;
  const v = value.trim();
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function normalizePhone(phone) {
  return String(phone).trim();
}

function isPhone(value) {
  if (typeof value !== "string") return false;
  const v = value.trim();
  if (!v) return false;
  return /^\+?[0-9 ()-]{7,20}$/.test(v);
}

module.exports = { normalizeEmail, isEmail, normalizePhone, isPhone };
