const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const dataDir = path.resolve(__dirname, "../../data");
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = process.env.BOLAO_DB_PATH
  ? path.resolve(process.cwd(), process.env.BOLAO_DB_PATH)
  : path.join(dataDir, "bolao2026.sqlite");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = ON");

module.exports = db;
