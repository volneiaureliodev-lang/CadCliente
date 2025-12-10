// src/routes/clientes.js
const express = require("express");
const { pool } = require("../db");

const router = express.Router();

function validarCliente({ nome, email, celular }) {
  if (!nome || !email || !celular) return "Nome, e-mail e celular são obrigatórios.";
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailOk) return "E-mail inválido.";
  return null;
}

// CREATE
router.post("/", async (req, res) => {
  const { nome, email, celular, observacoes } = req.body;
  const erro = validarCliente(req.body);
  if (erro) return res.status(400).json({ erro });

  try {
    const result = await pool.query(
      `INSERT INTO clientes (nome, email, celular, observacoes)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [nome.trim(), email.trim(), celular.trim(), observacoes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (e) {
    if (e.code === "23505") {
      return res.status(409).json({ erro: "E-mail já cadastrado." });
    }
    console.error(e);
    res.status(500).json({ erro: "Erro ao criar cliente." });
  }
});

// READ ALL
router.get("/", async (req, res) => {
  const { q } = req.query;

  let sql = "SELECT * FROM clientes";
  let params = [];

  if (q) {
    sql += " WHERE nome ILIKE $1 OR email ILIKE $1";
    params.push(`%${q}%`);
  }

  sql += " ORDER BY nome";

  try {
    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ erro: "Erro ao listar clientes." });
  }
});

// READ ONE
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM clientes WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ erro: "Erro ao buscar cliente." });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  const { nome, email, celular, observacoes } = req.body;
  const erro = validarCliente(req.body);
  if (erro) return res.status(400).json({ erro });

  try {
    const result = await pool.query(
      `UPDATE clientes
       SET nome = $1, email = $2, celular = $3, observacoes = $4
       WHERE id = $5
       RETURNING *`,
      [nome.trim(), email.trim(), celular.trim(), observacoes || null, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ erro: "Erro ao atualizar cliente." });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM clientes WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: "Cliente não encontrado." });
    }

    res.status(204).end();
  } catch (e) {
    res.status(500).json({ erro: "Erro ao excluir cliente." });
  }
});

module.exports = router;


