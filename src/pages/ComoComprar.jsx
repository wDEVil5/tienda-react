import { useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import CabeceraPagina from "../components/CabeceraPagina.jsx";
import styles from "./ComoComprar.module.css";

// Página "Cómo comprar": 3 pasos estáticos del flujo de compra. Se enlaza desde
// el footer (columna Ayuda) y desde el menú. Contenido fijo, sin datos del servidor.
const ICONOS = {
  carrito: (
    <>
      <path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 8H6" />
      <circle cx="9.5" cy="19.5" r="1.2" />
      <circle cx="17.5" cy="19.5" r="1.2" />
    </>
  ),
  pago: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  pedido: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
};

const PASOS = [
  {
    icono: "carrito",
    titulo: "Arma tu carrito",
    texto: "Busca o navega por categoría y agrega productos. El carrito se guarda aunque cierres la pestaña.",
  },
  {
    icono: "pago",
    titulo: "Elige entrega y paga",
    texto: "Retiro en tienda gratis o despacho a domicilio. Paga con Mercado Pago o tarjeta, de forma segura.",
  },
  {
    icono: "pedido",
    titulo: "Sigue tu pedido",
    texto: "Desde “Mis pedidos” ves el estado en todo momento: pagada, en preparación, enviada y entregada.",
  },
];

export default function ComoComprar() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <article className={styles.pagina}>
      <CabeceraPagina
        titulo="Cómo comprar"
        intro="Comprar en SumarketExpress toma solo tres pasos."
      />

      <ol className={styles.pasos}>
        {PASOS.map((paso) => (
          <li key={paso.icono} className={styles.paso}>
            <span className={styles.icono} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {ICONOS[paso.icono]}
              </svg>
            </span>
            <h2 className={styles.pasoTitulo}>{paso.titulo}</h2>
            <p className={styles.pasoTexto}>{paso.texto}</p>
          </li>
        ))}
      </ol>

      <section className={styles.cierre} aria-label="Empezar a comprar">
        <div>
          <h2>¿Listo para empezar?</h2>
          <p>Mira todo lo que tenemos disponible hoy.</p>
        </div>
        <Link to="/catalogo" className={styles.cierreBoton}>Ir al catálogo</Link>
      </section>
    </article>
  );
}
