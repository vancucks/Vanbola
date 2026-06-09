import { Link } from "react-router-dom";

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export default function HomePage({ games }) {
  const nextGames = games.slice(0, 8);

  return (
    <section className="stack">
      <div className="section-head">
        <div>
          <span className="eyebrow">Agenda</span>
          <h2>Jogos da Copa</h2>
        </div>
        <Link className="small-link" to="/palpites">
          Palpitar
        </Link>
      </div>

      {nextGames.length === 0 ? (
        <div className="empty-state">
          <h3>Nenhum jogo cadastrado ainda</h3>
          <p>O admin pode cadastrar os primeiros jogos no painel.</p>
        </div>
      ) : (
        <div className="fixture-list">
          {nextGames.map((game) => (
            <article className="fixture" key={game.id}>
              <div>
                <span>{game.stage}</span>
                <strong>
                  {game.home_team} x {game.away_team}
                </strong>
              </div>
              <time>{formatDate(game.kickoff_at)}</time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
