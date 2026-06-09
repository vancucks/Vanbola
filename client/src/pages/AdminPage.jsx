import { useEffect, useMemo, useState } from "react";

const emptyGame = {
  id: null,
  stage: "Fase de grupos",
  homeTeam: "",
  awayTeam: "",
  kickoffAt: "",
  predictionsLocked: false
};

function toDatetimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function AdminPage({
  cupResult,
  games,
  onCreateGame,
  onUpdateGame,
  onSetResult,
  onToggleLock,
  onSaveCupResult
}) {
  const [form, setForm] = useState(emptyGame);
  const [resultForm, setResultForm] = useState({});
  const [cup, setCup] = useState({ champion: "", topScorer: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const editing = useMemo(() => Boolean(form.id), [form.id]);

  useEffect(() => {
    setResultForm(
      Object.fromEntries(
        games.map((game) => [
          game.id,
          {
            homeScore: game.home_score ?? "",
            awayScore: game.away_score ?? ""
          }
        ])
      )
    );
  }, [games]);

  useEffect(() => {
    setCup({
      champion: cupResult?.champion || "",
      topScorer: cupResult?.top_scorer || ""
    });
  }, [cupResult]);

  function editGame(game) {
    setMessage("");
    setError("");
    setForm({
      id: game.id,
      stage: game.stage,
      homeTeam: game.home_team,
      awayTeam: game.away_team,
      kickoffAt: toDatetimeLocal(game.kickoff_at),
      predictionsLocked: Boolean(game.predictions_locked)
    });
  }

  async function submitGame(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        kickoffAt: new Date(form.kickoffAt).toISOString()
      };

      if (editing) await onUpdateGame(form.id, payload);
      else await onCreateGame(payload);

      setForm(emptyGame);
      setMessage(editing ? "Jogo atualizado." : "Jogo cadastrado.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitResult(gameId) {
    setMessage("");
    setError("");

    try {
      await onSetResult(gameId, resultForm[gameId]);
      setMessage("Resultado final cadastrado.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitCup(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await onSaveCupResult(cup);
      setMessage("Resultado geral da Copa salvo.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="stack">
      <div className="section-head">
        <div>
          <span className="eyebrow">Admin</span>
          <h2>Jogos e resultados</h2>
        </div>
      </div>

      <article className="card">
        <h3>{editing ? "Editar jogo" : "Cadastrar jogo"}</h3>
        <form onSubmit={submitGame}>
          <div className="form-grid">
            <label>
              Fase
              <input
                required
                value={form.stage}
                onChange={(event) => setForm({ ...form, stage: event.target.value })}
              />
            </label>
            <label>
              Inicio
              <input
                required
                type="datetime-local"
                value={form.kickoffAt}
                onChange={(event) => setForm({ ...form, kickoffAt: event.target.value })}
              />
            </label>
            <label>
              Mandante
              <input
                required
                value={form.homeTeam}
                onChange={(event) => setForm({ ...form, homeTeam: event.target.value })}
              />
            </label>
            <label>
              Visitante
              <input
                required
                value={form.awayTeam}
                onChange={(event) => setForm({ ...form, awayTeam: event.target.value })}
              />
            </label>
          </div>
          <label className="check-row">
            <input
              checked={form.predictionsLocked}
              type="checkbox"
              onChange={(event) => setForm({ ...form, predictionsLocked: event.target.checked })}
            />
            Bloquear palpites
          </label>
          <div className="actions-row">
            <button className="primary">{editing ? "Salvar alteracoes" : "Cadastrar"}</button>
            {editing && (
              <button className="secondary" type="button" onClick={() => setForm(emptyGame)}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </article>

      <article className="card">
        <h3>Campeao e artilheiro oficiais</h3>
        <form onSubmit={submitCup}>
          <div className="form-grid">
            <label>
              Campeao
              <input value={cup.champion} onChange={(event) => setCup({ ...cup, champion: event.target.value })} />
            </label>
            <label>
              Artilheiro
              <input value={cup.topScorer} onChange={(event) => setCup({ ...cup, topScorer: event.target.value })} />
            </label>
          </div>
          <button className="primary">Salvar oficiais</button>
        </form>
      </article>

      {(message || error) && <p className={error ? "error" : "success"}>{error || message}</p>}

      <div className="admin-games">
        {games.map((game) => (
          <article className="card compact" key={game.id}>
            <div className="game-head">
              <div>
                <span className="eyebrow">{game.stage}</span>
                <h3>
                  {game.home_team} x {game.away_team}
                </h3>
              </div>
              <button className="secondary" onClick={() => editGame(game)}>
                Editar
              </button>
            </div>
            <div className="score-row compact-score">
              <input
                inputMode="numeric"
                min="0"
                type="number"
                value={resultForm[game.id]?.homeScore ?? ""}
                onChange={(event) =>
                  setResultForm({
                    ...resultForm,
                    [game.id]: { ...resultForm[game.id], homeScore: event.target.value }
                  })
                }
              />
              <strong>x</strong>
              <input
                inputMode="numeric"
                min="0"
                type="number"
                value={resultForm[game.id]?.awayScore ?? ""}
                onChange={(event) =>
                  setResultForm({
                    ...resultForm,
                    [game.id]: { ...resultForm[game.id], awayScore: event.target.value }
                  })
                }
              />
            </div>
            <div className="actions-row">
              <button className="primary" onClick={() => submitResult(game.id)}>
                Salvar resultado
              </button>
              <button className="secondary" onClick={() => onToggleLock(game.id, !game.predictions_locked)}>
                {game.predictions_locked ? "Reabrir" : "Bloquear"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
