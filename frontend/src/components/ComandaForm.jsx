import { useState } from "react";
import { ZONE_BUCATARIE } from "../constants";
import styles from "./ComandaForm.module.css";

export default function ComandaForm({ categorii = [], onAdd }) {
  const [titlu, setTitlu] = useState("");
  const [zona, setZona] = useState("grill");
  const [categorieId, setCategorieId] = useState("");
  const [eroare, setEroare] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const curat = titlu.trim();
    if (curat.length < 3) {
      setEroare("Denumirea preparatului trebuie să aibă cel puțin 3 caractere.");
      return;
    }

    setEroare("");
    setSubmitting(true);
    try {
      await onAdd({
        titlu: curat,
        zona,
        categorie_id: categorieId ? Number(categorieId) : null,
      });
      setTitlu("");
      setZona("grill");
      setCategorieId("");
    } catch (err) {
      setEroare(err.message || "Nu am putut adăuga comanda.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.heading}>Adaugă comandă</h2>

      <label className={styles.label} htmlFor="titlu-preparat">
        Preparat
      </label>
      <input
        id="titlu-preparat"
        className={styles.input}
        type="text"
        placeholder="Ex: Adana Kebab cu ardei copt"
        value={titlu}
        onChange={(e) => setTitlu(e.target.value)}
        disabled={submitting}
      />

      <label className={styles.label} htmlFor="categorie-preparat">
        Categorie
      </label>
      <select
        id="categorie-preparat"
        className={styles.select}
        value={categorieId}
        onChange={(e) => setCategorieId(e.target.value)}
        disabled={submitting}
      >
        <option value="">Fără categorie</option>
        {categorii.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nume}
          </option>
        ))}
      </select>

      <label className={styles.label} htmlFor="zona-bucatarie">
        Zonă bucătărie
      </label>
      <select
        id="zona-bucatarie"
        className={styles.select}
        value={zona}
        onChange={(e) => setZona(e.target.value)}
        disabled={submitting}
      >
        {ZONE_BUCATARIE.map((z) => (
          <option key={z.value} value={z.value}>
            {z.label}
          </option>
        ))}
      </select>

      {eroare && <p className={styles.error}>{eroare}</p>}

      <button className={styles.button} type="submit" disabled={submitting}>
        {submitting ? "Se adaugă..." : "Adaugă comanda"}
      </button>
    </form>
  );
}