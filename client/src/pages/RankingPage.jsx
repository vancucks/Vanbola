export default function RankingPage({ ranking }) {
  return (
    <section className="stack">
      <div className="section-head">
        <div>
          <span className="eyebrow">Classificacao</span>
          <h2>Ranking geral</h2>
        </div>
      </div>

      {ranking.length === 0 ? (
        <div className="empty-state">
          <h3>Ranking vazio</h3>
          <p>Quando os participantes entrarem e os resultados forem cadastrados, a tabela aparece aqui.</p>
        </div>
      ) : (
        <div className="ranking-list">
          {ranking.map((item, index) => (
            <article className="rank-row" key={item.userId}>
              <span className="rank-position">{index + 1}</span>
              <div>
                <strong>{item.nickname}</strong>
                <small>
                  Jogos {item.matchPoints} | Campeao {item.championPoints} | Artilheiro{" "}
                  {item.topScorerPoints}
                </small>
              </div>
              <strong>{item.points} pts</strong>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
