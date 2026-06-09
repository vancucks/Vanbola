const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/connection");
const authMiddleware = require("../middleware/auth");
const { jwtSecret, tokenExpiresIn } = require("../config/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign({ nickname: user.nickname, role: user.role }, jwtSecret, {
    subject: String(user.id),
    expiresIn: tokenExpiresIn
  });
}

function publicUser(user) {
  return {
    id: user.id,
    nickname: user.nickname,
    role: user.role,
    createdAt: user.created_at
  };
}

router.post("/register", async (req, res) => {
  const nickname = String(req.body.nickname || "").trim();
  const password = String(req.body.password || "");

  if (nickname.length < 3 || password.length < 4) {
    return res.status(400).json({
      message: "Use um apelido com 3+ caracteres e senha com 4+ caracteres."
    });
  }

  const existing = db.prepare("SELECT id FROM users WHERE nickname = ?").get(nickname);
  if (existing) {
    return res.status(409).json({ message: "Esse apelido ja esta em uso." });
  }

  const totalUsers = db.prepare("SELECT COUNT(*) AS total FROM users").get().total;
  const role = totalUsers === 0 ? "admin" : "participant";
  const passwordHash = await bcrypt.hash(password, 10);

  const result = db
    .prepare("INSERT INTO users (nickname, password_hash, role) VALUES (?, ?, ?)")
    .run(nickname, passwordHash, role);

  const user = db
    .prepare("SELECT id, nickname, role, created_at FROM users WHERE id = ?")
    .get(result.lastInsertRowid);

  return res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const nickname = String(req.body.nickname || "").trim();
  const password = String(req.body.password || "");
  const user = db.prepare("SELECT * FROM users WHERE nickname = ?").get(nickname);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: "Apelido ou senha invalidos." });
  }

  return res.json({ token: signToken(user), user: publicUser(user) });
});

router.post("/logout", (_req, res) => {
  return res.json({ message: "Logout realizado no cliente." });
});

router.get("/me", authMiddleware, (req, res) => {
  return res.json({ user: publicUser(req.user) });
});

module.exports = router;
