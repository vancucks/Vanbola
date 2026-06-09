require("dotenv").config();

const express = require("express");
const cors = require("cors");
const migrate = require("./db/migrate");
const authMiddleware = require("./middleware/auth");
const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const gamesRoutes = require("./routes/games.routes");
const predictionsRoutes = require("./routes/predictions.routes");
const rankingRoutes = require("./routes/ranking.routes");
const adminRoutes = require("./routes/admin.routes");

migrate();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true
  })
);
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true, name: "Bolao 2026 API" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", authMiddleware, usersRoutes);
app.use("/api/games", authMiddleware, gamesRoutes);
app.use("/api/predictions", authMiddleware, predictionsRoutes);
app.use("/api/ranking", authMiddleware, rankingRoutes);
app.use("/api/admin", authMiddleware, adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  return res.status(500).json({ message: "Erro interno do servidor." });
});

module.exports = app;
