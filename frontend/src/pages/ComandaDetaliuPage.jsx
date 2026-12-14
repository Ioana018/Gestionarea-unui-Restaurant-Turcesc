import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getComanda, getCategorii, updateComanda, deleteComanda } from "../api";
import { ZONE_BUCATARIE, ETICHETE_ZONE } from "../constants";
import styles from "./ComandaDetaliuPage.module.css";

export default function ComandaDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [comanda, setComanda] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eroare, setEroare] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [titlu, setTitlu] = useState("");
  const [zona, setZona] = useState("grill");
  const [categorieId, setCategorieId] = useState("");
  const [gata, setGata] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formEroare, setFormEroare] = useState("");

  useEffect(() => {
    let activ = true;
    async function incarca() {
      setLoading(true);
      setEroare("");
      try {
        const [data, listaCat] = await Promise.all([
          getComanda(id),
          getCategorii(),
        ]);
        if (activ) {
          setComanda(data);
          setCategorii(listaCat);
          setTitlu(data.titlu);
          setZona(data.zona);
          setCategorieId(data.categorie_id ? String(data.categorie_id) : "");
          setGata(data.gata);
        }
      } catch (err) {
        if (activ) setEroare(err.message || "Comanda nu a fost găsită.");
      } finally {
        if (activ) setLoading(false);
      }
    }
    incarca();
    return () => {
      activ = false;
    };
  }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    const curat = titlu.trim();
    if (curat.length < 3) {
      setFormEroare("Denumirea trebuie să aibă cel puțin 3 caractere.");
      return;
    }

    setFormEroare("");
    setSaving(true);
    try {
      const actualizata = await updateComanda(comanda.id, {
        titlu: curat,
        zona,
        categorie_id: categorieId ? Number(categorieId) : null,
        gata,
      });
      setComanda(actualizata);
      setEditMode(false);
    } catch (err) {
      setFormEroare(err.message || "Nu am putut salva modificările.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    await deleteComanda(comanda.id);
    navigate("/");
  }

  if (loading) return <p className={styles.status}>Se încarcă detaliile...</p>;
  if (eroare) {
    return (
      <div className={styles.box}>
        <p className={styles.error}>{eroare}</p>
        <Link to="/" className={styles.backLink}>
          ← Înapoi la comenzi
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.box}>
      <Link to="/" className={styles.backLink}>
        ← Înapoi la comenzi
      </Link>

      {!editMode ? (
        <>
          <h1 className={styles.title}>{comanda.titlu}</h1>
          <dl className={styles.meta}>
            <div>
              <dt>Zonă bucătărie</dt>
              <dd>{ETICHETE_ZONE[comanda.zona] || comanda.zona}</dd>
            </div>
            <div>
              <dt>Categorie</dt>
              <dd>{comanda.categorie_nume || "Fără categorie"}</dd>
            </div>
            <div>
              <dt>Stare</dt>
              <dd>{comanda.gata ? "Gata de servire" : "În preparare"}</dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setEditMode(true)}
            >
              Editează
            </button>
            <button
              type="button"
              className={styles.dangerBtn}
              onClick={handleDelete}
            >
              Șterge comanda
            </button>
          </div>
        </>
      ) : (
        <form className={styles.form} onSubmit={handleSave} noValidate>
          <h1 className={styles.title}>Editează comanda</h1>

          <label className={styles.label} htmlFor="edit-titlu">
            Preparat
          </label>
          <input
            id="edit-titlu"
            className={styles.input}
            type="text"
            value={titlu}
            onChange={(e) => setTitlu(e.target.value)}
            disabled={saving}
          />

          <label className={styles.label} htmlFor="edit-categorie">
            Categorie
          </label>
          <select
            id="edit-categorie"
            className={styles.select}
            value={categorieId}
            onChange={(e) => setCategorieId(e.target.value)}
            disabled={saving}
          >
            <option value="">Fără categorie</option>
            {categorii.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nume}
              </option>
            ))}
          </select>

          <label className={styles.label} htmlFor="edit-zona">
            Zonă bucătărie
          </label>
          <select
            id="edit-zona"
            className={styles.select}
            value={zona}
            onChange={(e) => setZona(e.target.value)}
            disabled={saving}
          >
            {ZONE_BUCATARIE.map((z) => (
              <option key={z.value} value={z.value}>
                {z.label}
              </option>
            ))}
          </select>

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={gata}
              onChange={(e) => setGata(e.target.checked)}
              disabled={saving}
            />
            <span>Gata de servire</span>
          </label>

          {formEroare && <p className={styles.error}>{formEroare}</p>}

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={saving}
            >
              {saving ? "Se salvează..." : "Salvează"}
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setEditMode(false);
                setTitlu(comanda.titlu);
                setZona(comanda.zona);
                setCategorieId(
                  comanda.categorie_id ? String(comanda.categorie_id) : ""
                );
                setGata(comanda.gata);
                setFormEroare("");
              }}
              disabled={saving}
            >
              Anulează
            </button>
          </div>
        </form>
      )}
    </div>
  );
}