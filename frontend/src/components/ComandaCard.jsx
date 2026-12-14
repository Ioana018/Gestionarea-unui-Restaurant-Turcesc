import { Link } from "react-router-dom";
import { ETICHETE_ZONE } from "../constants";
import styles from "./ComandaCard.module.css";

export default function ComandaCard({ comanda, onToggle, onDelete }) {
  return (
    <article className={`${styles.card} ${comanda.gata ? styles.done : ""}`}> <div className={styles.main}> <input type="checkbox" checked={comanda.gata} onChange={() => onToggle(comanda)} aria-label={`Marchează "${comanda.titlu}" ca gata`}
        />
        <div>
          <Link to={`/comenzi/${comanda.id}`} className={styles.title}>
            {comanda.titlu}
          </Link>
          <div className={styles.badges}>
            <span className={`${styles.badge}${styles[comanda.zona]}`}>
              {ETICHETE_ZONE[comanda.zona] || comanda.zona}
            </span>
            {comanda.categorie_nume && (
              <span className={styles.categoryBadge}>
                {comanda.categorie_nume}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        className={styles.deleteBtn}
        onClick={() => onDelete(comanda.id)}
      >
        Șterge
      </button>
    </article>
  );
}