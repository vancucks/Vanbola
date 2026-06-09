import { useState } from "react";

export default function ProfilePage({ user, onUpdateProfile, onLogout }) {
  const [form, setForm] = useState({ nickname: user.nickname, password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      await onUpdateProfile(form);
      setForm((current) => ({ ...current, password: "" }));
      setMessage("Perfil atualizado.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="stack">
      <div className="section-head">
        <div>
          <span className="eyebrow">Minha conta</span>
          <h2>Perfil</h2>
        </div>
      </div>

      <article className="card">
        <form onSubmit={handleSubmit}>
          <label>
            Apelido
            <input
              minLength="3"
              required
              value={form.nickname}
              onChange={(event) => setForm({ ...form, nickname: event.target.value })}
            />
          </label>
          <label>
            Nova senha
            <input
              minLength="4"
              placeholder="Deixe vazio para manter"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          {message && <p className="success">{message}</p>}
          {error && <p className="error">{error}</p>}
          <button className="primary" disabled={loading}>
            {loading ? "Salvando..." : "Salvar perfil"}
          </button>
        </form>
      </article>

      <button className="secondary full" onClick={onLogout}>
        Sair
      </button>
    </section>
  );
}
