const jwt = require("jsonwebtoken");
const db = require("../db/connection");
const { jwtSecret } = require("../config/auth");

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [, token] = authHeader.split(" ");

  if (!token) {
    return res.status(401).json({ message: "Token nao informado." });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = db
      .prepare("SELECT id, nickname, role, created_at FROM users WHERE id = ?")
      .get(payload.sub);

    if (!user) {
      return res.status(401).json({ message: "Usuario nao encontrado." });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalido ou expirado." });
  }
}

module.exports = authMiddleware;
