const express = require("express");
const db = require("../db/connection");

const router = express.Router();

router.get("/", (_req, res) => {
  const games = db
    .prepare(
      `SELECT id, stage, home_team, away_team, kickoff_at, home_score, away_score,
              status, predictions_locked
         FROM games
        ORDER BY datetime(kickoff_at) ASC`
    )
    .all();

  return res.json({ games });
});

module.exports = router;
