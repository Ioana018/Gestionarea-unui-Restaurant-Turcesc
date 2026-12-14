import { useEffect, useState } from "react";
import {
  getComenzi,
  getCategorii,
  createComanda,
  updateComanda,
  deleteComanda,
} from "../api";
import ComandaForm from "../components/ComandaForm";
import ComandaCard from "../components/ComandaCard";
import styles from "./ComenziPage.module.css";

export default function ComenziPage() {
  const [comenzi, setComenzi] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eroare, setEroare] = useState("");

  useEffect(() => {
    let activ = true;
    async function incarca() {
      setLoading(true);
      setEroare("");
      try {
        const [listaComenzi, listaCategorii] = await Promise.all([
          getComenzi(),
          getCategorii(),
        ]);
        if (activ) {
          setComenzi(listaComenzi);
          setCategorii(listaCategorii);
        }
      } catch (err) {
        if (activ) setEroare(err.message || "Nu am putut încărca datele.");
      } finally {
        if (activ) setLoading(false);
      }
    }
    incarca();
    return () => {
      activ = false;
    };
  }, []);

  async function handleAdd(payload) {
    const creata = await createComanda(payload);
    setComenzi((prev) => [creata, ...prev]);
  }

  async function handleToggle(comanda) {
    const actualizata = await updateComanda(comanda.id, {
      gata: !comanda.gata,
    });
    setComenzi((prev) =>
      prev.map((c) => (c.id === comanda.id ? actualizata : c))
    );
  }

  async function handleDelete(id) {
    await deleteComanda(id);
    setComenzi((prev) => prev.filter((c) => c.id !== id));
  }

  const active = comenzi.filter((c) => !c.gata).length;

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <ComandaForm categorii={categorii} onAdd={handleAdd} />
      </aside>

      <section className={styles.listSection}>
        <header className={styles.header}>
          <h1 className={styles.title}>Comenzile mele</h1>
          {!loading && !eroare && (
            <p className={styles.subtitle}>
              {comenzi.length} comenzi, dintre care {active} active
            </p>
          )}
        </header>

        {loading && <p className={styles.status}>Se încarcă comenzile...</p>}
        {eroare && <p className={styles.error}>{eroare}</p>}

        {!loading && !eroare && comenzi.length === 0 && (
          <p className={styles.status}>Nu există comenzi înregistrate.</p>
        )}

        <div className={styles.grid}>
          {comenzi.map((comanda) => (
            <ComandaCard
              key={comanda.id}
              comanda={comanda}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </section>
    </div>
  );
}