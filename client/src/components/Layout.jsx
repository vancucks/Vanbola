import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav.jsx";

export default function Layout({ user }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">Bolao 2026</span>
          <h1>O bolao da turma</h1>
        </div>
        <div className="avatar" title={user?.nickname}>
          {user?.nickname?.slice(0, 1).toUpperCase()}
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <BottomNav isAdmin={user?.role === "admin"} />
    </div>
  );
}
