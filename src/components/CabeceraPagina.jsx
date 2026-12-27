import { Link } from "react-router-dom";
import styles from "./CabeceraPagina.module.css";
import Icono from "./Icono.jsx";

// Cabecera de las páginas informativas: banda gris con círculo, igual que el hero de la
// portada. La comparten "Cómo comprar", las páginas de contenido y los estados (404, error,
// baja de newsletter): con `icono` muestra un disco con el ícono y `children` son las acciones.
export default function CabeceraPagina({ eyebrow, titulo, intro, icono, children }) {
  return (
    <header className={`${styles.banda} ${icono ? styles.conIcono : ""}`}>
      {icono && (
        <span className={styles.icono} aria-hidden="true">
          <Icono nombre={icono} />
        </span>
      )}
      <div className={styles.interior}>
        <nav className={styles.miga} aria-label="Ruta de navegación">
          <Link to="/">Tienda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{titulo}</span>
        </nav>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1 className={styles.titulo}>{titulo}</h1>
        {intro && <p className={styles.intro}>{intro}</p>}
        {children && <div className={styles.acciones}>{children}</div>}
      </div>
    </header>
  );
}
