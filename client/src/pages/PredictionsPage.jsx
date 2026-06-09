import GameCard from "../components/GameCard.jsx";

export default function PredictionsPage({
  games,
  predictions,
  special,
  onChangePrediction,
  onSavePrediction,
  onChangeSpecial,
  onSaveSpecial,
  savingGameId,
  savingSpecial
}) {
  return (
    <section className="stack">
      <div className="section-head">
        <div>
          <span className="eyebrow">Meus palpites</span>
          <h2>Placar, campeao e artilheiro</h2>
        </div>
      </div>

      <article className="card">
        <h3>Palpites especiais</h3>
        <p className="muted">Campeao da Copa e artilheiro podem ser alterados ate o primeiro jogo.</p>
        <div className="form-grid">
          <label>
            Campeao
            <input
              value={special.champion || ""}
              onChange={(event) => onChangeSpecial("champion", event.target.value)}
              placeholder="Ex: Brasil"
            />
          </label>
          <label>
            Artilheiro
            <input
              value={special.top_scorer || ""}
              onChange={(event) => onChangeSpecial("top_scorer", event.target.value)}
              placeholder="Ex: Vini Jr."
            />
          </label>
        </div>
        <button className="primary" disabled={savingSpecial} onClick={onSaveSpecial}>
          {savingSpecial ? "Salvando..." : "Salvar especiais"}
        </button>
      </article>

      {games.map((game) => (
        <GameCard
          game={game}
          key={game.id}
          prediction={predictions[game.id]}
          saving={savingGameId === game.id}
          onChangePrediction={onChangePrediction}
          onSavePrediction={onSavePrediction}
        />
      ))}
    </section>
  );
}
