const express = require("express");
const db = require("../db/connection");

const router = express.Router();

function gameIsOpen(game) {
  return !game.predictions_locked && new Date(game.kickoff_at).getTime() > Date.now();
}

router.get("/me", (req, res) => {
  const matches = db
    .prepare("SELECT game_id, home_score, away_score FROM match_predictions WHERE user_id = ?")
    .all(req.user.id);
  const special = db
    .prepare("SELECT champion, top_scorer FROM special_predictions WHERE user_id = ?")
    .get(req.user.id) || { champion: "", top_scorer: "" };

  return res.json({ matches, special });
});

router.put("/games/:gameId", (req, res) => {
  const gameId = Number(req.params.gameId);
  const game = db.prepare("SELECT * FROM games WHERE id = ?").get(gameId);

  if (!game) {
    return res.status(404).json({ message: "Jogo nao encontrado." });
  }

  if (!gameIsOpen(game)) {
    return res.status(423).json({ message: "Palpites bloqueados para este jogo." });
  }

  const homeScore = Number(req.body.homeScore);
  const awayScore = Number(req.body.awayScore);

  if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore) || homeScore < 0 || awayScore < 0) {
    return res.status(400).json({ message: "Informe placares validos para o palpite." });
  }

  db.prepare(
    `INSERT INTO match_predictions (user_id, game_id, home_score, away_score)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, game_id)
     DO UPDATE SET home_score = excluded.home_score,
                   away_score = excluded.away_score,
                   updated_at = CURRENT_TIMESTAMP`
  ).run(req.user.id, gameId, homeScore, awayScore);

  const prediction = db
    .prepare("SELECT game_id, home_score, away_score FROM match_predictions WHERE user_id = ? AND game_id = ?")
    .get(req.user.id, gameId);

  return res.json({ prediction });
});

router.put("/special", (req, res) => {
  const firstGame = db
    .prepare("SELECT kickoff_at FROM games ORDER BY datetime(kickoff_at) ASC LIMIT 1")
    .get();

  if (firstGame && new Date(firstGame.kickoff_at).getTime() <= Date.now()) {
    return res.status(423).json({ message: "Palpites especiais ja foram bloqueados." });
  }

  const champion = String(req.body.champion || "").trim();
  const topScorer = String(req.body.topScorer || "").trim();

  db.prepare(
    `INSERT INTO special_predictions (user_id, champion, top_scorer)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id)
     DO UPDATE SET champion = excluded.champion,
                   top_scorer = excluded.top_scorer,
                   updated_at = CURRENT_TIMESTAMP`
  ).run(req.user.id, champion, topScorer);

  return res.json({
    special: db
      .prepare("SELECT champion, top_scorer FROM special_predictions WHERE user_id = ?")
      .get(req.user.id)
  });
});

module.exports = router;
