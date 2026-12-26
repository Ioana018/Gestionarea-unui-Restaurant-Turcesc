import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAROLA_MIN = 8;
const BCRYPT_COST = 10;
const ROLURI_VALIDE = ["ospatar", "bucatar", "hostess", "manager"];
const STATUSURI_DECIZIE = ["approved", "rejected"];

function creeazaToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
  );
}

// Hash-ul parolei nu pleacă niciodată către client
function userPublic(user) {
  return {
    id: user.id,
    nume: user.nume,
    email: user.email,
    rol: user.rol,
    status: user.status,
  };
}

// Verifică în baza de date că utilizatorul curent este manager aprobat
async function requireManager(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT rol, status FROM users WHERE id = ?",
      [req.user.id]
    );
    const current = rows[0];
    if (!current || current.rol !== "manager" || current.status !== "approved") {
      return res
        .status(403)
        .json({ error: "Doar managerul aprobat poate gestiona cererile" });
    }
    next();
  } catch (err) {
    next(err);
  }
}

// POST /auth/register
router.post("/register", async (req, res, next) => {
  const nume = String(req.body?.nume ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");
  const rol = String(req.body?.rol ?? "ospatar").trim().toLowerCase();

  if (!nume) return res.status(400).json({ error: "Numele este obligatoriu" });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Email invalid" });
  if (parola.length < PAROLA_MIN) {
    return res
      .status(400)
      .json({ error: `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere` });
  }
  if (!ROLURI_VALIDE.includes(rol)) {
    return res.status(400).json({ error: "Poziție / rol invalid" });
  }

  const parolaHash = await bcrypt.hash(parola, BCRYPT_COST);

  try {
    const [result] = await pool.query(
      "INSERT INTO users (nume, email, parola_hash, rol, status) VALUES (?, ?, ?, ?, 'pending')",
      [nume, email, parolaHash, rol]
    );
    const user = {
      id: result.insertId,
      nume,
      email,
      rol,
      status: "pending",
    };
    res.status(201).json({ token: creeazaToken(user), user: userPublic(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Există deja un cont cu acest email" });
    }
    next(err);
  }
});

// POST /auth/login
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const parola = String(req.body?.parola ?? "");

    const [rows] = await pool.query(
      "SELECT id, nume, email, parola_hash, rol, status FROM users WHERE email = ?",
      [email]
    );
    const user = rows[0];

    // Același mesaj pentru email inexistent și pentru parolă greșită
    const ok = user ? await bcrypt.compare(parola, user.parola_hash) : false;

    if (!ok) {
      return res.status(401).json({ error: "Email sau parolă greșită" });
    }

    res.json({ token: creeazaToken(user), user: userPublic(user) });
  } catch (err) {
    next(err);
  }
});

// GET /auth/me (verifică token-ul și întoarce utilizatorul curent)
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nume, email, rol, status FROM users WHERE id = ?",
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: "Utilizatorul nu mai există" });
    }
    res.json(userPublic(rows[0]));
  } catch (err) {
    next(err);
  }
});

// GET /auth/cereri (doar pentru manager aprobat: angajați în așteptare)
router.get("/cereri", requireAuth, requireManager, async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nume, email, rol, status, created_at FROM users WHERE status = 'pending' ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PATCH /auth/cereri/:id (doar pentru manager aprobat: aprobă sau respinge)
router.patch("/cereri/:id", requireAuth, requireManager, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status ?? "").trim().toLowerCase();

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "ID invalid" });
    }
    if (!STATUSURI_DECIZIE.includes(status)) {
      return res.status(400).json({ error: "Status invalid" });
    }

    const [result] = await pool.query(
      "UPDATE users SET status = ? WHERE id = ?",
      [status, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Angajatul nu a fost găsit" });
    }

    const [rows] = await pool.query(
      "SELECT id, nume, email, rol, status FROM users WHERE id = ?",
      [id]
    );
    res.json(userPublic(rows[0]));
  } catch (err) {
    next(err);
  }
});

export default router;
