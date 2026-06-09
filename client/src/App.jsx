import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import PredictionsPage from "./pages/PredictionsPage.jsx";
import RankingPage from "./pages/RankingPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import { apiFetch, clearSession, getStoredSession, storeSession } from "./services/api.js";

function ProtectedRoute({ token, children }) {
  if (!token) return <Navigate replace to="/login" />;
  return children;
}

function AdminRoute({ user, children }) {
  if (user?.role !== "admin") return <Navigate replace to="/" />;
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const initialSession = getStoredSession();
  const [token, setToken] = useState(initialSession.token);
  const [user, setUser] = useState(initialSession.user);
  const [games, setGames] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [special, setSpecial] = useState({ champion: "", top_scorer: "" });
  const [cupResult, setCupResult] = useState({ champion: "", top_scorer: "" });
  const [savingGameId, setSavingGameId] = useState(null);
  const [savingSpecial, setSavingSpecial] = useState(false);

  async function loadData() {
    if (!localStorage.getItem("bolao_token")) return;

    const [gamesData, rankingData, predictionsData] = await Promise.all([
      apiFetch("/games"),
      apiFetch("/ranking"),
      apiFetch("/predictions/me")
    ]);

    setGames(gamesData.games);
    setRanking(rankingData.ranking);
    setPredictions(
      Object.fromEntries(
        predictionsData.matches.map((prediction) => [prediction.game_id, prediction])
      )
    );
    setSpecial(predictionsData.special || { champion: "", top_scorer: "" });

    const currentUser = getStoredSession().user;
    if (currentUser?.role === "admin") {
      const cupData = await apiFetch("/admin/cup-result");
      setCupResult(cupData.result || { champion: "", top_scorer: "" });
    }
  }

  useEffect(() => {
    loadData().catch(() => handleLogout());
  }, [token]);

  async function handleAuth(mode, form) {
    const data = await apiFetch(`/auth/${mode}`, {
      method: "POST",
      body: JSON.stringify(form)
    });

    storeSession(data);
    setToken(data.token);
    setUser(data.user);
  }

  function handleLogout() {
    clearSession();
    setToken(null);
    setUser(null);
    setGames([]);
    setRanking([]);
    setPredictions({});
    setSpecial({ champion: "", top_scorer: "" });
    setCupResult({ champion: "", top_scorer: "" });
    navigate("/login");
  }

  async function updateProfile(form) {
    const data = await apiFetch("/users/me", {
      method: "PUT",
      body: JSON.stringify(form)
    });
    const nextUser = { ...user, ...data.user };
    localStorage.setItem("bolao_user", JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function changePrediction(gameId, field, value) {
    setPredictions((current) => ({
      ...current,
      [gameId]: {
        ...(current[gameId] || { game_id: gameId }),
        [field]: value
      }
    }));
  }

  async function savePrediction(gameId) {
    const prediction = predictions[gameId];

    if (prediction?.home_score === "" || prediction?.away_score === "" || !prediction) {
      window.alert("Informe os dois placares antes de salvar.");
      return;
    }

    setSavingGameId(gameId);

    try {
      const data = await apiFetch(`/predictions/games/${gameId}`, {
        method: "PUT",
        body: JSON.stringify({
          homeScore: Number(prediction?.home_score),
          awayScore: Number(prediction?.away_score)
        })
      });

      setPredictions((current) => ({ ...current, [gameId]: data.prediction }));
    } finally {
      setSavingGameId(null);
    }
  }

  function changeSpecial(field, value) {
    setSpecial((current) => ({ ...current, [field]: value }));
  }

  async function saveSpecial() {
    setSavingSpecial(true);

    try {
      const data = await apiFetch("/predictions/special", {
        method: "PUT",
        body: JSON.stringify({
          champion: special.champion,
          topScorer: special.top_scorer
        })
      });

      setSpecial(data.special);
    } finally {
      setSavingSpecial(false);
    }
  }

  async function createGame(payload) {
    await apiFetch("/admin/games", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    await loadData();
  }

  async function updateGame(id, payload) {
    await apiFetch(`/admin/games/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    await loadData();
  }

  async function setResult(id, payload) {
    await apiFetch(`/admin/games/${id}/result`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    });
    await loadData();
  }

  async function toggleLock(id, locked) {
    await apiFetch(`/admin/games/${id}/lock`, {
      method: "PATCH",
      body: JSON.stringify({ locked })
    });
    await loadData();
  }

  async function saveCupResult(payload) {
    const data = await apiFetch("/admin/cup-result", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    setCupResult(data.result || { champion: "", top_scorer: "" });
    await loadData();
  }

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" onAuth={handleAuth} />} />
      <Route path="/cadastro" element={<AuthPage mode="register" onAuth={handleAuth} />} />

      <Route
        element={
          <ProtectedRoute token={token}>
            <Layout user={user} />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage games={games} />} />
        <Route
          path="/palpites"
          element={
            <PredictionsPage
              games={games}
              predictions={predictions}
              savingGameId={savingGameId}
              savingSpecial={savingSpecial}
              special={special}
              onChangePrediction={changePrediction}
              onChangeSpecial={changeSpecial}
              onSavePrediction={savePrediction}
              onSaveSpecial={saveSpecial}
            />
          }
        />
        <Route path="/ranking" element={<RankingPage ranking={ranking} />} />
        <Route
          path="/perfil"
          element={<ProfilePage user={user} onLogout={handleLogout} onUpdateProfile={updateProfile} />}
        />
        <Route
          path="/admin"
          element={
            <AdminRoute user={user}>
              <AdminPage
                cupResult={cupResult}
                games={games}
                onCreateGame={createGame}
                onSaveCupResult={saveCupResult}
                onSetResult={setResult}
                onToggleLock={toggleLock}
                onUpdateGame={updateGame}
              />
            </AdminRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate replace to={token ? "/" : "/login"} />} />
    </Routes>
  );
}
