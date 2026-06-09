const express = require("express");
const db = require("../db/connection");

const router = express.Router();

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function outcome(homeScore, awayScore) {
  if (homeScore > awayScore) return "home";
  if (awayScore > homeScore) return "away";
  return "draw";
}

router.get("/", (_req, res) => {
  const users = db.prepare("SELECT id, nickname FROM users ORDER BY nickname ASC").all();
  const games = db
    .prepare("SELECT id, home_score, away_score FROM games WHERE status = 'finished'")
    .all();
  const predictions = db.prepare("SELECT * FROM match_predictions").all();
  const specialPredictions = db.prepare("SELECT * FROM special_predictions").all();
  const cupResult = db.prepare("SELECT champion, top_scorer FROM cup_results WHERE id = 1").get();

  const predictionsByUserGame = new Map(
    predictions.map((prediction) => [`${prediction.user_id}:${prediction.game_id}`, prediction])
  );
  const specialByUser = new Map(specialPredictions.map((prediction) => [prediction.user_id, prediction]));

  const ranking = users.map((user) => {
    let matchPoints = 0;

    // Pontuacao simples e transparente: exato ganha mais, vencedor/empate correto ganha parcial.
    for (const game of games) {
      const prediction = predictionsByUserGame.get(`${user.id}:${game.id}`);
      if (!prediction) continue;

      const exact =
        prediction.home_score === game.home_score && prediction.away_score === game.away_score;
      const correctOutcome =
        outcome(prediction.home_score, prediction.away_score) ===
        outcome(game.home_score, game.away_score);

      if (exact) matchPoints += 5;
      else if (correctOutcome) matchPoints += 3;
    }

    const special = specialByUser.get(user.id);
    const championPoints =
      cupResult?.champion && normalize(special?.champion) === normalize(cupResult.champion) ? 10 : 0;
    const topScorerPoints =
      cupResult?.top_scorer && normalize(special?.top_scorer) === normalize(cupResult.top_scorer)
        ? 10
        : 0;

    return {
      userId: user.id,
      nickname: user.nickname,
      points: matchPoints + championPoints + topScorerPoints,
      matchPoints,
      championPoints,
      topScorerPoints
    };
  });

  ranking.sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname));

  return res.json({ ranking });
});

module.exports = router;
