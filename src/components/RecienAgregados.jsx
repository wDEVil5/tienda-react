import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ImagenProducto from "./ImagenProducto.jsx";
import { useCarritoContext } from "../context/CarritoContext.jsx";
import { useCorazonFavorito } from "../hooks/useCorazonFavorito.js";
import { useIrAProducto } from "../hooks/useIrAProducto.js";
import styles from "./RecienAgregados.module.css";

const formatoPrecio = (monto) => `$\u202F${monto.toLocaleString("es-CL")}`;

// Tarjeta compacta: imagen cuadrada con insignia y corazón, y debajo nombre +
// precio a la izquierda y botón de carrito a la derecha.
function TarjetaReciente({ producto }) {
  const { agregarAlCarrito } = useCarritoContext();
  const { favorito, alternarCorazon } = useCorazonFavorito(producto);
  const { alClicProducto } = useIrAProducto();
  const slug = producto.slug ?? producto.id;
  const enOferta = producto.precioAnterior !== null;
  const descuento = enOferta
    ? Math.round((1 - producto.precio / producto.precioAnterior) * 100)
    : 0;

  return (
    <article className={styles.tarjeta}>
      <div className={styles.imagenWrap}>
        <Link
          to={`/producto/${slug}`}
          className={styles.imagenEnlace}
          onClick={(evento) => alClicProducto(evento, slug)}
          aria-label={producto.nombre}
        >
          <ImagenProducto className={styles.imagen} src={producto.imagen} alt="" />
        </Link>
        <span className={`${styles.insignia} ${enOferta ? styles.insigniaOferta : ""}`}>
          {enOferta ? `−${descuento}%` : "Nuevo"}
        </span>
        <button
          type="button"
          className={styles.corazon}
          onClick={alternarCorazon}
          aria-pressed={favorito}
          aria-label={
            favorito
              ? `Quitar ${producto.nombre} de favoritos`
              : `Agregar ${producto.nombre} a favoritos`
          }
        >
          <i className={`${favorito ? "fa-solid" : "fa-regular"} fa-heart`} aria-hidden="true"></i>
        </button>
      </div>

      <div className={styles.pie}>
        <div className={styles.datos}>
          <h3 className={styles.nombre}>
            <Link
              to={`/producto/${slug}`}
              title={producto.nombre}
              onClick={(evento) => alClicProducto(evento, slug)}
            >
              {producto.nombre}
            </Link>
          </h3>
          <p className={styles.precios}>
            <span className={styles.precio}>{formatoPrecio(producto.precio)}</span>
            {enOferta && (
              <span className={styles.precioAntes}>{formatoPrecio(producto.precioAnterior)}</span>
            )}
          </p>
        </div>
        <button
          type="button"
          className={styles.carrito}
          onClick={() => agregarAlCarrito(producto)}
          aria-label={`Agregar ${producto.nombre} al carrito`}
        >
          <svg className={styles.iconoCarrito} viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="20" r="1.4" />
              <circle cx="18" cy="20" r="1.4" />
              <path d="M2.5 3h2l2.2 12.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.3L21 7H6" />
            </g>
          </svg>
          {/* Se muestra en lugar del carrito al pasar el mouse sobre la tarjeta. */}
          <svg className={styles.iconoMas} viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </article>
  );
}

// Sección "Recién agregados": título a la izquierda, flechas redondas a la
// derecha y una pista de 4 tarjetas por pantalla (2 en móvil) con scroll suave.
function RecienAgregados({ productos }) {
  const pistaRef = useRef(null);
  const [alInicio, setAlInicio] = useState(true);
  const [alFinal, setAlFinal] = useState(false);

  // Habilita/deshabilita las flechas según el scroll (evento + rAF al montar).
  const actualizarFlechas = useCallback(() => {
    const el = pistaRef.current;
    if (!el) return;
    const margen = 4; // tolerancia por subpíxeles
    setAlInicio(el.scrollLeft <= margen);
    setAlFinal(el.scrollLeft + el.clientWidth >= el.scrollWidth - margen);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(actualizarFlechas);
    window.addEventListener("resize", actualizarFlechas);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", actualizarFlechas);
    };
  }, [actualizarFlechas, productos]);

  const desplazar = (direccion) => {
    const el = pistaRef.current;
    if (!el) return;
    el.scrollBy({ left: direccion * el.clientWidth, behavior: "smooth" });
  };

  if (!productos?.length) return null;

  return (
    <section className={styles.seccion} aria-labelledby="titulo-recientes">
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id="titulo-recientes" className={styles.titulo}>Recién agregados</h2>
          <div className={styles.flechas}>
            <button
              type="button"
              className={styles.flecha}
              onClick={() => desplazar(-1)}
              disabled={alInicio}
              aria-label="Ver productos anteriores"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M20 12H4M10 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.flecha}
              onClick={() => desplazar(1)}
              disabled={alFinal}
              aria-label="Ver más productos"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </header>

        <ul className={styles.pista} ref={pistaRef} onScroll={actualizarFlechas}>
          {productos.map((producto) => (
            <li className={styles.slot} key={producto.id}>
              <TarjetaReciente producto={producto} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default RecienAgregados;
