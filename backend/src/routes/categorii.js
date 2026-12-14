import { Router } from "express";
import pool from "../db.js";

const router = Router();

// GET /categorii
router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nume FROM categorii ORDER BY id ASC"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;