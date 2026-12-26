import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const PAROLA_MIN = 8;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState("ospatar");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function valideaza() {
    if (!nume.trim()) return "Numele este obligatoriu.";
    if (!email.includes("@")) return "Email invalid.";
    if (parola.length < PAROLA_MIN) {
      return `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere.`;
    }
    if (parola !== confirmare) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await register(nume.trim(), email, parola, rol);
      navigate("/", { replace: true });
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <span className={styles.badge}>Înregistrare personal</span>
          <h1>Alătură-te echipei Turkish Kebab</h1>
          <p className={styles.heroLead}>
            Alege poziția ta din restaurant pentru a primi acces la fluxul
            potrivit. Cererea ta va fi trimisă managerului incintei pentru
            aprobare.
          </p>
        </div>

        <div className={styles.rolesList}>
          <div className={styles.roleChip}>
            <strong>Ospătar</strong>
            <span>Trimite comenzi direct</span>
          </div>
          <div className={styles.roleChip}>
            <strong>Bucătar</strong>
            <span>Flux live de preparare</span>
          </div>
          <div className={styles.roleChip}>
            <strong>Hostess</strong>
            <span>Mese și rezervări</span>
          </div>
          <div className={styles.roleChip}>
            <strong>Manager</strong>
            <span>Aprobă conturi noi</span>
          </div>
        </div>
      </section>

      <section className={`panel ${styles.wrap}`}>
        <h2>Cont nou de angajat</h2>
        <p className={styles.subtitle}>
          Completează datele pentru a trimite cererea de acces.
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Nume complet
            <input
              type="text"
              value={nume}
              onChange={(e) => setNume(e.target.value)}
              autoComplete="name"
              placeholder="ex: Andrei Popescu"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="ex: andrei@restaurant.local"
            />
          </label>
          <label>
            Poziție în restaurant
            <select value={rol} onChange={(e) => setRol(e.target.value)}>
              <option value="ospatar">Ospătar</option>
              <option value="bucatar">Bucătar</option>
              <option value="hostess">Hostess</option>
              <option value="manager">Manager</option>
            </select>
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              autoComplete="new-password"
              placeholder="Minimum 8 caractere"
            />
          </label>
          <label>
            Confirmă parola
            <input
              type="password"
              value={confirmare}
              onChange={(e) => setConfirmare(e.target.value)}
              autoComplete="new-password"
              placeholder="Repetă parola"
            />
          </label>
          {eroare && <p className="error">{eroare}</p>}
          <button type="submit" className="btn" disabled={trimite}>
            {trimite ? "Se trimite cererea..." : "Creează cont"}
          </button>
        </form>

        <div className={styles.notice}>
          După creare, profilul tău va rămâne în așteptare până când managerul
          restaurantului îl aprobă.
        </div>

        <p className={styles.alt}>
          Ai deja cont? <Link to="/login">Autentifică-te</Link>
        </p>
      </section>
    </div>
  );
}
