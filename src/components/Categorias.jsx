import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ImagenProducto from "./ImagenProducto.jsx";
import styles from "./Categorias.module.css";

const NOMBRES_CATEGORIA = {
  "women's clothing": "Moda mujer",
  "men's clothing": "Moda hombre",
  jewelery: "Joyería",
  jewelry: "Joyería",
  electronics: "Electrónica",
};

function nombreVisible(nombre = "") {
  return NOMBRES_CATEGORIA[nombre.trim().toLowerCase()] ?? nombre;
}

// Parallax de la tarjeta: guarda la posición del cursor respecto al centro (-1 a 1)
// en las variables CSS --px/--py; el CSS desplaza la foto y el texto con ellas. Al
// salir se borran y las capas vuelven a su lugar. (Solo se aplica con mouse y sin
// "reducir movimiento": ver Categorias.module.css.)
const parallax = {
  onMouseMove(evento) {
    const tarjeta = evento.currentTarget;
    const caja = tarjeta.getBoundingClientRect();
    tarjeta.style.setProperty("--px", (((evento.clientX - caja.left) / caja.width) * 2 - 1).toFixed(3));
    tarjeta.style.setProperty("--py", (((evento.clientY - caja.top) / caja.height) * 2 - 1).toFixed(3));
  },
  onMouseLeave(evento) {
    evento.currentTarget.style.removeProperty("--px");
    evento.currentTarget.style.removeProperty("--py");
  },
};

// Sección "Categorías": título a la izquierda, flechas redondas a la derecha y una
// pista de tarjetas grandes (3 por pantalla) cuyos vecinos asoman atenuados en los
// bordes. La categoría no tiene imagen propia: usamos la de su primer producto.
function Categorias({ productos = [], categorias = [] }) {
  const pistaRef = useRef(null);
  const [alInicio, setAlInicio] = useState(true);
  const [alFinal, setAlFinal] = useState(false);

  // Habilita/deshabilita flechas y velos según el scroll (evento + rAF al montar).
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
  }, [actualizarFlechas, productos, categorias]);

  // Avanza una tarjeta (ancho de la primera + el hueco entre tarjetas).
  const desplazar = (direccion) => {
    const pista = pistaRef.current;
    const primera = pista?.firstElementChild;
    if (!pista || !primera) return;
    const hueco = parseFloat(getComputedStyle(pista).columnGap) || 0;
    pista.scrollBy({ left: direccion * (primera.offsetWidth + hueco), behavior: "smooth" });
  };

  const conteos = productos.reduce((resultado, producto) => {
    const slug = producto.categoriaSlug;
    if (slug) resultado.set(slug, (resultado.get(slug) ?? 0) + 1);
    return resultado;
  }, new Map());

  const lista = categorias.length
    ? categorias
    : [...conteos.entries()].map(([slug, cantidad]) => ({
        slug,
        nombre: productos.find((producto) => producto.categoriaSlug === slug)?.categoria ?? slug,
        productoCount: cantidad,
      }));

  if (!lista.length) return null;

  return (
    <section className={styles.seccion} aria-labelledby="categorias-titulo">
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 className={styles.titulo} id="categorias-titulo">Categorías</h2>
          <div className={styles.flechas}>
            <button
              type="button"
              className={styles.flecha}
              onClick={() => desplazar(-1)}
              disabled={alInicio}
              aria-label="Ver categorías anteriores"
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
              aria-label="Ver más categorías"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </header>
      </div>

      <div className={styles.marco}>
        {!alInicio && <span className={`${styles.velo} ${styles.veloIzq}`} aria-hidden="true" />}
        {!alFinal && <span className={`${styles.velo} ${styles.veloDer}`} aria-hidden="true" />}

        <ul className={styles.pista} ref={pistaRef} onScroll={actualizarFlechas}>
          {lista.map((categoria) => {
            const slug = categoria.slug;
            const cantidad = categoria.productoCount ?? conteos.get(slug) ?? 0;
            const imagen = productos.find((producto) => producto.categoriaSlug === slug)?.imagen;
            const nombre = nombreVisible(categoria.nombre);
            const contenido = (
              <>
                <span className={styles.foto}>
                  <ImagenProducto className={styles.imagen} src={imagen} alt="" />
                </span>
                <span className={styles.pie}>
                  <span className={styles.nombre}>{nombre}</span>
                  <span className={styles.detalle}>
                    {cantidad > 0
                      ? `${cantidad} ${cantidad === 1 ? "producto" : "productos"}`
                      : "Próximamente"}
                  </span>
                </span>
              </>
            );

            return (
              <li className={styles.slot} key={slug ?? categoria.nombre}>
                {cantidad > 0 && slug ? (
                  <Link className={styles.tarjeta} to={`/categoria/${slug}`} {...parallax}>
                    {contenido}
                  </Link>
                ) : (
                  <div className={`${styles.tarjeta} ${styles.inactiva}`}>{contenido}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default Categorias;
