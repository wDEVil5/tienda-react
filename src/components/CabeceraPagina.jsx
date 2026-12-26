import { Link } from "react-router-dom";
import styles from "./CabeceraPagina.module.css";

// Cabecera de las páginas informativas: banda gris con círculo, igual que el hero de la
// portada. La comparten "Cómo comprar" y las páginas de contenido (Nosotros, FAQ, etc.).
export default function CabeceraPagina({ eyebrow, titulo, intro }) {
  return (
    <header className={styles.banda}>
      <div className={styles.interior}>
        <nav className={styles.miga} aria-label="Ruta de navegación">
          <Link to="/">Tienda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{titulo}</span>
        </nav>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1 className={styles.titulo}>{titulo}</h1>
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>
    </header>
  );
}
