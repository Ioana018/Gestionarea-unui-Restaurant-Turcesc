import { Router } from "express";
import pool from "../db.js";
import {
  valideazaId,
  valideazaComandaNoua,
  valideazaComandaPartial,
} from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.
const SELECT_COMANDA = `
  SELECT
    c.id,
    c.user_id,
    c.categorie_id,
    cat.nume AS categorie_nume,
    c.titlu,
    c.gata,
    c.zona,
    c.created_at
  FROM comenzi c
  LEFT JOIN categorii cat ON cat.id = c.categorie_id
`;

function formateazaRand(row) {
  return {
    ...row,
    gata: Boolean(row.gata),
  };
}

// GET /comenzi
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `${SELECT_COMANDA} WHERE c.user_id = ? ORDER BY c.gata ASC, c.created_at DESC, c.id DESC`,
      [req.user.id]
    );
    res.json(rows.map(formateazaRand));
  } catch (err) {
    next(err);
  }
});

// GET /comenzi/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = valideazaId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID invalid" });
    }

    const [rows] = await pool.query(
      `${SELECT_COMANDA} WHERE c.id = ? AND c.user_id = ?`,
      [id, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Comanda nu a fost găsită" });
    }

    res.json(formateazaRand(rows[0]));
  } catch (err) {
    next(err);
  }
});

// POST /comenzi
router.post("/", async (req, res, next) => {
  try {
    const { error, value } = valideazaComandaNoua(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    if (value.categorie_id !== null) {
      const [cats] = await pool.query("SELECT id FROM categorii WHERE id = ?", [
        value.categorie_id,
      ]);
      if (cats.length === 0) {
        return res.status(400).json({ error: "Categoria selectată nu există" });
      }
    }

    const [result] = await pool.query(
      "INSERT INTO comenzi (user_id, categorie_id, titlu, gata, zona) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, value.categorie_id, value.titlu, value.gata, value.zona]
    );

    const [rows] = await pool.query(
      `${SELECT_COMANDA} WHERE c.id = ? AND c.user_id = ?`,
      [result.insertId, req.user.id]
    );
    res.status(201).json(formateazaRand(rows[0]));
  } catch (err) {
    next(err);
  }
});

// PATCH /comenzi/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const id = valideazaId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID invalid" });
    }

    const { error, value } = valideazaComandaPartial(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    if (value.categorie_id !== undefined && value.categorie_id !== null) {
      const [cats] = await pool.query("SELECT id FROM categorii WHERE id = ?", [
        value.categorie_id,
      ]);
      if (cats.length === 0) {
        return res.status(400).json({ error: "Categoria selectată nu există" });
      }
    }

    const fields = Object.keys(value);
    if (fields.length === 0) {
      return res.status(400).json({ error: "Nimic de actualizat" });
    }

    const setClause = fields.map((f) => `${f} = ?`).join(", ");
    const values = [...fields.map((f) => value[f]), id, req.user.id];

    const [result] = await pool.query(
      `UPDATE comenzi SET ${setClause} WHERE id = ? AND user_id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Comanda nu a fost găsită" });
    }

    const [rows] = await pool.query(
      `${SELECT_COMANDA} WHERE c.id = ? AND c.user_id = ?`,
      [id, req.user.id]
    );
    res.json(formateazaRand(rows[0]));
  } catch (err) {
    next(err);
  }
});

// DELETE /comenzi/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const id = valideazaId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID invalid" });
    }

    const [result] = await pool.query(
      "DELETE FROM comenzi WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Comanda nu a fost găsită" });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
