require("dotenv").config();

module.exports = {
  jwtSecret: process.env.JWT_SECRET || "bolao-2026-dev-secret",
  tokenExpiresIn: "7d"
};
