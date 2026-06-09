const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/connection");

const router = express.Router();

router.put("/me", async (req, res) => {
  const nickname = String(req.body.nickname || "").trim();
  const password = String(req.body.password || "");

  if (nickname.length < 3) {
    return res.status(400).json({ message: "O apelido precisa ter pelo menos 3 caracteres." });
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE nickname = ? AND id <> ?")
    .get(nickname, req.user.id);

  if (existing) {
    return res.status(409).json({ message: "Esse apelido ja esta em uso." });
  }

  if (password) {
    if (password.length < 4) {
      return res.status(400).json({ message: "A nova senha precisa ter 4+ caracteres." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    db.prepare(
      "UPDATE users SET nickname = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(nickname, passwordHash, req.user.id);
  } else {
    db.prepare("UPDATE users SET nickname = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
      nickname,
      req.user.id
    );
  }

  const user = db
    .prepare("SELECT id, nickname, role, created_at FROM users WHERE id = ?")
    .get(req.user.id);

  return res.json({ user });
});

module.exports = router;
