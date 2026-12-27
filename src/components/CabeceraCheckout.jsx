import { Link } from "react-router-dom";
import styles from "./CabeceraCheckout.module.css";
import Icono from "./Icono.jsx";

const PASOS = ["Envío", "Pago", "Listo"];

// Barra superior común del flujo de compra (checkout, pago y resultado).
// `paso` es el paso en curso (1–3); `completo` marca los tres como hechos.
function CabeceraCheckout({ paso, completo = false }) {
  return (
    <header className={styles.cabecera}>
      <Link to="/" className={styles.volver}>
        <Icono nombre="flechaIzq" />
        <span>Volver a la tienda</span>
      </Link>
      <ol className={styles.pasos} aria-label={`Paso ${paso} de 3`}>
        {PASOS.map((nombre, indice) => {
          const numero = indice + 1;
          const hecho = completo || numero < paso;
          const activo = !completo && numero === paso;
          const clase = activo ? styles.activo : hecho ? styles.hecho : "";
          return (
            <li key={nombre} className={`${styles.paso} ${clase}`} aria-current={activo ? "step" : undefined}>
              <span className={styles.punto}>
                {hecho ? <Icono nombre="check" /> : numero}
              </span>
              <span className={styles.nombre}>{nombre}</span>
            </li>
          );
        })}
      </ol>
    </header>
  );
}

export default CabeceraCheckout;
