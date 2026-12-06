import { Link } from "react-router-dom";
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

function Categorias({ productos = [], categorias = [] }) {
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
          <h2 className={styles.titulo} id="categorias-titulo">Explora las categorías</h2>
          <Link className={styles.accion} to="/catalogo">
            Ver catálogo <span aria-hidden="true">↗</span>
          </Link>
        </header>

        <div className={styles.grid}>
          {lista.slice(0, 6).map((categoria) => {
            const slug = categoria.slug;
            const cantidad = categoria.productoCount ?? conteos.get(slug) ?? 0;
            const contenido = (
              <>
                <span className={styles.nombre}>{nombreVisible(categoria.nombre)}</span>
                <span className={styles.detalle}>
                  {cantidad > 0 ? `${cantidad} ${cantidad === 1 ? "producto" : "productos"}` : "Próximamente"}
                </span>
                <span className={styles.flecha} aria-hidden="true">↗</span>
              </>
            );

            return cantidad > 0 && slug ? (
              <Link className={styles.tarjeta} key={slug} to={`/categoria/${slug}`}>
                {contenido}
              </Link>
            ) : (
              <div className={`${styles.tarjeta} ${styles.inactiva}`} key={slug ?? categoria.nombre}>
                {contenido}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Categorias;
