import { Link, useLocation } from "react-router-dom";
import { Home, ListChecks, Trophy, UserRound, Shield } from "lucide-react";

const items = [
  { to: "/", label: "Jogos", icon: Home },
  { to: "/palpites", label: "Palpites", icon: ListChecks },
  { to: "/ranking", label: "Ranking", icon: Trophy },
  { to: "/perfil", label: "Perfil", icon: UserRound }
];

export default function BottomNav({ isAdmin }) {
  const location = useLocation();
  const navItems = isAdmin ? [...items, { to: "/admin", label: "Admin", icon: Shield }] : items;

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.to;

        return (
          <Link className={active ? "nav-item active" : "nav-item"} key={item.to} to={item.to}>
            <Icon size={20} strokeWidth={2.1} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
