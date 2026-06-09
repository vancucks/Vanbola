function adminMiddleware(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Acesso restrito ao admin." });
  }

  return next();
}

module.exports = adminMiddleware;
