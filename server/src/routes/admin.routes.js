const express = require("express");
const db = require("../db/connection");
const adminMiddleware = require("../middleware/admin");

const router = express.Router();
router.use(adminMiddleware);

function readGame(id) {
  return db.prepare("SELECT * FROM games WHERE id = ?").get(id);
}

router.post("/games", (req, res) => {
  const stage = String(req.body.stage || "").trim();
  const homeTeam = String(req.body.homeTeam || "").trim();
  const awayTeam = String(req.body.awayTeam || "").trim();
  const kickoffAt = String(req.body.kickoffAt || "").trim();

  if (!stage || !homeTeam || !awayTeam || Number.isNaN(Date.parse(kickoffAt))) {
    return res.status(400).json({ message: "Preencha fase, selecoes e horario valido." });
  }

  const result = db
    .prepare(
      `INSERT INTO games (stage, home_team, away_team, kickoff_at)
       VALUES (?, ?, ?, ?)`
    )
    .run(stage, homeTeam, awayTeam, new Date(kickoffAt).toISOString());

  return res.status(201).json({ game: readGame(result.lastInsertRowid) });
});

router.put("/games/:id", (req, res) => {
  const id = Number(req.params.id);
  const game = readGame(id);

  if (!game) {
    return res.status(404).json({ message: "Jogo nao encontrado." });
  }

  const stage = String(req.body.stage || "").trim();
  const homeTeam = String(req.body.homeTeam || "").trim();
  const awayTeam = String(req.body.awayTeam || "").trim();
  const kickoffAt = String(req.body.kickoffAt || "").trim();
  const locked = req.body.predictionsLocked ? 1 : 0;

  if (!stage || !homeTeam || !awayTeam || Number.isNaN(Date.parse(kickoffAt))) {
    return res.status(400).json({ message: "Preencha fase, selecoes e horario valido." });
  }

  db.prepare(
    `UPDATE games
        SET stage = ?, home_team = ?, away_team = ?, kickoff_at = ?,
            predictions_locked = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`
  ).run(stage, homeTeam, awayTeam, new Date(kickoffAt).toISOString(), locked, id);

  return res.json({ game: readGame(id) });
});

router.patch("/games/:id/result", (req, res) => {
  const id = Number(req.params.id);
  const game = readGame(id);

  if (!game) {
    return res.status(404).json({ message: "Jogo nao encontrado." });
  }

  const homeScore = Number(req.body.homeScore);
  const awayScore = Number(req.body.awayScore);

  if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore) || homeScore < 0 || awayScore < 0) {
    return res.status(400).json({ message: "Informe placares finais validos." });
  }

  db.prepare(
    `UPDATE games
        SET home_score = ?, away_score = ?, status = 'finished',
            predictions_locked = 1, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`
  ).run(homeScore, awayScore, id);

  return res.json({ game: readGame(id) });
});

router.patch("/games/:id/lock", (req, res) => {
  const id = Number(req.params.id);
  const game = readGame(id);

  if (!game) {
    return res.status(404).json({ message: "Jogo nao encontrado." });
  }

  db.prepare("UPDATE games SET predictions_locked = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
    req.body.locked ? 1 : 0,
    id
  );

  return res.json({ game: readGame(id) });
});

router.get("/cup-result", (_req, res) => {
  return res.json({
    result: db.prepare("SELECT champion, top_scorer FROM cup_results WHERE id = 1").get()
  });
});

router.put("/cup-result", (req, res) => {
  const champion = String(req.body.champion || "").trim() || null;
  const topScorer = String(req.body.topScorer || "").trim() || null;

  db.prepare(
    "UPDATE cup_results SET champion = ?, top_scorer = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1"
  ).run(champion, topScorer);

  return res.json({
    result: db.prepare("SELECT champion, top_scorer FROM cup_results WHERE id = 1").get()
  });
});

module.exports = router;
