// src/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const clientesRouter = require("./routes/clientes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.use("/api/clientes", clientesRouter);

app.listen(process.env.PORT, () => {
  console.log(`🚀 API rodando em http://localhost:${process.env.PORT}`);
});