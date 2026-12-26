import "dotenv/config";
import app from "./app.js";
import pool from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET lipsește sau e prea scurt (minimum 32 de caractere).");
  process.exit(1);
}

try {
  await pool.query("SELECT 1");
  console.log("Conectat la MariaDB");
  app.listen(PORT, () => {
    console.log(`Serverul rulează pe http://localhost:${PORT}`);
  });
} catch (err) {
  console.error("Nu m-am putut conecta la MariaDB:", err.message);
  process.exit(1);
}
