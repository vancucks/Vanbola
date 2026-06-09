import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function AuthPage({ mode, onAuth }) {
  const navigate = useNavigate();
  const isRegister = mode === "register";
  const [form, setForm] = useState({ nickname: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onAuth(mode, form);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <span className="eyebrow">Bolao 2026</span>
        <h1>{isRegister ? "Criar conta" : "Entrar"}</h1>
        <p>Palpites da Copa, ranking da turma e zero dinheiro real.</p>

        <form onSubmit={handleSubmit}>
          <label>
            Apelido
            <input
              autoFocus
              minLength="3"
              required
              value={form.nickname}
              onChange={(event) => setForm({ ...form, nickname: event.target.value })}
            />
          </label>

          <label>
            Senha
            <input
              minLength="4"
              required
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="primary full" disabled={loading}>
            {loading ? "Aguarde..." : isRegister ? "Cadastrar" : "Entrar"}
          </button>
        </form>

        <Link className="text-link" to={isRegister ? "/login" : "/cadastro"}>
          {isRegister ? "Ja tenho conta" : "Criar uma conta"}
        </Link>
      </section>
    </main>
  );
}
