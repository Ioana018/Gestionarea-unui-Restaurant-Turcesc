import express from "express";
import cors from "cors";
import comenziRouter from "./routes/comenzi.js";
import categoriiRouter from "./routes/categorii.js";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/comenzi", comenziRouter);
app.use("/categorii", categoriiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Ruta nu există" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Eroare internă de server" });
});

export default app;