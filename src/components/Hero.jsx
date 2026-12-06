import { Link } from "react-router-dom";
import styles from "./Hero.module.css";

const NOMBRES_CATEGORIA = {
  "women's clothing": "Moda mujer",
  "men's clothing": "Moda hombre",
  jewelery: "Joyería",
  jewelry: "Joyería",
  electronics: "Electrónica",
};

function Hero({ productos = [] }) {
  const categorias = [...new Map(
    productos
      .filter((producto) => producto.categoria && producto.categoriaSlug)
      .map((producto) => [producto.categoriaSlug, {
        nombre: producto.categoria,
        slug: producto.categoriaSlug,
      }]),
  ).values()].slice(0, 4);

  const hayOfertas = productos.some((producto) => producto.precioAnterior != null);

  return (
    <section className={styles.hero} aria-labelledby="hero-titulo">
      <div className={styles.inner}>
        <div className={styles.copia}>
          <h1 className={styles.titulo} id="hero-titulo">Compra en Sumarket</h1>
          <p className={styles.parrafo}>
            Explora el catálogo y arma tu pedido online.
          </p>
          <div className={styles.acciones}>
            <Link to="/catalogo" className={styles.btnPrimario}>Ver catálogo <span aria-hidden="true">↗</span></Link>
            {hayOfertas && <Link to="/ofertas" className={styles.btnSecundario}>Ver ofertas</Link>}
          </div>
        </div>

        {categorias.length > 0 && (
          <nav className={styles.accesos} aria-label="Accesos a categorías">
            <h2 className={styles.accesosTitulo}>Ir directo a</h2>
            <ul className={styles.listaCategorias}>
              {categorias.map((categoria) => (
                <li key={categoria.slug}>
                  <Link to={`/categoria/${categoria.slug}`}>
                    {NOMBRES_CATEGORIA[categoria.nombre.toLowerCase()] ?? categoria.nombre}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  );
}

export default Hero;
