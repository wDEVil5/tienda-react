import { Link } from "react-router-dom";
import styles from "./BarraBeneficios.module.css";
import { useReglas } from "../context/ReglasContext.jsx";

// Iconos de línea fina (viewBox 48×48, trazo currentColor): decorativos, el texto
// ya dice todo. Caja de envío, camión, escudo con visto y flechas de cambio.
const ICONOS = {
  retiro: (
    <>
      <path d="M6 14 24 5l18 9-18 9zM6 14v20l18 9V23M42 14v20l-18 9" />
      <path d="m15 9.5 18 9M31 25v6l4-2v-6M11 27l4 2M11 31l3 1.5" />
    </>
  ),
  despacho: (
    <>
      <path d="M5 12h25v20H5zM30 18h7l5 6v8H30" />
      <path d="M10 22h12M18 18l4 4-4 4" />
      <circle cx="14" cy="34" r="3.5" />
      <circle cx="35" cy="34" r="3.5" />
      <path d="M5 32h5.5M17.5 32h14M38.5 32H42" />
    </>
  ),
  pago: (
    <>
      <path d="M24 4 40 9v12c0 10-7 18-16 23C15 39 8 31 8 21V9z" />
      <path d="m24 9 11 3.5V21c0 7.500-5 13-11 17-6-4-11-9.500-11-17v-8.500z" />
      <path d="m18 22 5 5 9-9.500" />
    </>
  ),
  cambios: (
    <>
      <path d="M8.500 17A18 18 0 0 1 38 10.500M38 5v6h-6M39.500 31A18 18 0 0 1 10 37.500M10 43v-6h6" />
      <path d="M15 22h18l-4-4M33 27H15l4 4" />
    </>
  ),
};

// Tarjeta de beneficios que se solapa con el borde inferior del banner/hero
// (el solape lo define --solape-beneficios en index.css, compartido con los
// puntos del carrusel). Cada beneficio enlaza a su explicación. El costo y el
// umbral de despacho salen de las reglas de la tienda (no van hardcodeados).
function BarraBeneficios() {
  const { envioGratisDesde } = useReglas();
  const clp = (n) => `$\u202f${n.toLocaleString("es-CL")}`;

  const items = [
    { icono: "retiro", titulo: "Retiro en tienda", detalle: "Listo en 2 horas", href: "/como-comprar" },
    {
      icono: "despacho",
      titulo: "Despacho en 48 horas",
      detalle: envioGratisDesde ? `Gratis sobre ${clp(envioGratisDesde)}` : "Directo a tu casa",
      href: "/como-comprar",
    },
    { icono: "pago", titulo: "Pago seguro en línea", detalle: "4 medios de pago", href: "/como-comprar" },
    { icono: "cambios", titulo: "Cambios y devoluciones", detalle: "10 días, con boleta", href: "/terminos" },
  ];

  return (
    <section className={styles.barra} aria-label="Por qué comprar con nosotros">
      <ul className={styles.lista}>
        {items.map((item) => (
          <li key={item.titulo}>
            <Link to={item.href} className={styles.item}>
              <svg
                className={styles.icono}
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {ICONOS[item.icono]}
              </svg>
              <span className={styles.texto}>
                <span className={styles.titulo}>{item.titulo}</span>
                <span className={styles.detalle}>{item.detalle}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default BarraBeneficios;
