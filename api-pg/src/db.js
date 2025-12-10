// src/db.js
require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

pool.on("connect", () => console.log("✅ Conectado ao PostgreSQL"));
pool.on("error", (err) => console.error("❌ Erro no PostgreSQL:", err));

module.exports = { pool };