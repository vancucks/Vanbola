function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

function getWinner(home, away, homeScore, awayScore) {
  if (homeScore === "" || awayScore === "") return "Informe o placar";
  if (Number(homeScore) > Number(awayScore)) return `Vencedor: ${home}`;
  if (Number(awayScore) > Number(homeScore)) return `Vencedor: ${away}`;
  return "Empate";
}

export default function GameCard({ game, prediction, onChangePrediction, onSavePrediction, saving }) {
  const kickoffPassed = new Date(game.kickoff_at).getTime() <= Date.now();
  const locked = Boolean(game.predictions_locked) || kickoffPassed;
  const homeScore = prediction?.home_score ?? "";
  const awayScore = prediction?.away_score ?? "";

  return (
    <article className="card game-card">
      <div className="game-head">
        <div>
          <span className="eyebrow">{game.stage}</span>
          <h3>
            {game.home_team} x {game.away_team}
          </h3>
        </div>
        <span className={locked ? "status locked" : "status open"}>{locked ? "Fechado" : "Aberto"}</span>
      </div>

      <p className="muted">{formatDate(game.kickoff_at)}</p>

      {game.status === "finished" && (
        <p className="result">
          Resultado: {game.home_score} x {game.away_score}
        </p>
      )}

      <div className="score-row" aria-label="Palpite de placar">
        <label>
          <span>{game.home_team}</span>
          <input
            disabled={locked}
            inputMode="numeric"
            min="0"
            type="number"
            value={homeScore}
            onChange={(event) => onChangePrediction(game.id, "home_score", event.target.value)}
          />
        </label>
        <strong>x</strong>
        <label>
          <span>{game.away_team}</span>
          <input
            disabled={locked}
            inputMode="numeric"
            min="0"
            type="number"
            value={awayScore}
            onChange={(event) => onChangePrediction(game.id, "away_score", event.target.value)}
          />
        </label>
      </div>

      <div className="game-actions">
        <span className="muted">{getWinner(game.home_team, game.away_team, homeScore, awayScore)}</span>
        <button disabled={locked || saving} onClick={() => onSavePrediction(game.id)}>
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </article>
  );
}
