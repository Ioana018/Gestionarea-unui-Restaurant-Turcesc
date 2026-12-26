import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  const destinatie = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={destinatie} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Completează email-ul și parola.");
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await login(email, parola);
      navigate(destinatie, { replace: true });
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
          <span className={styles.badge}>Portal intern angajați</span>
          <h1>Turkish Kebab Staff</h1>
          <p className={styles.heroLead}>
            Platformă dedicată echipei restaurantului pentru preluarea rapidă a
            comenzilor, sincronizare directă cu bucătăria și gestionarea meselor
            rezervate.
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
        <h2>Autentificare</h2>
        <p className={styles.subtitle}>Intră în contul tău de angajat.</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="ex: ioana@restaurant.local"
              data-testid="login-email"
            />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              autoComplete="current-password"
              placeholder="••••••••"
              data-testid="login-password"
            />
          </label>
          {eroare && (
            <p className="error" data-testid="login-error">
              {eroare}
            </p>
          )}
          <button
            type="submit"
            className="btn"
            disabled={trimite}
            data-testid="login-submit"
          >
            {trimite ? "Se verifică..." : "Intră în cont"}
          </button>
        </form>

        <p className={styles.alt}>
          Ești angajat nou? <Link to="/register">Solicită acces</Link>
        </p>
      </section>
    </div>
  );
}
