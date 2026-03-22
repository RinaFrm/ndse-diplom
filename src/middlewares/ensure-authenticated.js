function ensureAuthenticated(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ status: "error", error: "требуется аутентификация" });
  }
  return next();
}

module.exports = { ensureAuthenticated };

