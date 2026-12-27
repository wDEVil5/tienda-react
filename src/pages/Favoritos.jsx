import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CuentaShell from "../components/CuentaShell.jsx";
import ImagenProducto from "../components/ImagenProducto.jsx";
import { useCarritoContext } from "../context/CarritoContext.jsx";
import { useFavoritos } from "../context/FavoritosContext.jsx";
import { useCorazonFavorito } from "../hooks/useCorazonFavorito.js";
import { useIrAProducto } from "../hooks/useIrAProducto.js";
import { obtenerFavoritos } from "../services/favoritosApi.js";
import styles from "./Favoritos.module.css";
import Icono from "../components/Icono.jsx";

// Formato compacto (fila) en vez de la tarjeta del catálogo: en la cuenta importa
// reconocer el producto, ver su precio y agregarlo o quitarlo, no explorar.
function FilaFavorito({ producto }) {
  const { agregarAlCarrito } = useCarritoContext();
  const { alClicProducto } = useIrAProducto();
  const { alternarCorazon } = useCorazonFavorito(producto);
  const slug = producto.slug ?? producto.id;
  const enOferta = producto.precioAnterior !== null;
  const descuento = enOferta ? Math.round((1 - producto.precio / producto.precioAnterior) * 100) : 0;
  const alAbrir = (evento) => alClicProducto(evento, slug);

  return (
    <li className={styles.fila}>
      <Link to={`/producto/${slug}`} onClick={alAbrir} className={styles.miniatura} tabIndex={-1} aria-hidden="true">
        <ImagenProducto className={styles.imagen} src={producto.imagen} alt="" />
      </Link>
      <div className={styles.datos}>
        {producto.marca?.nombre && <p className={styles.marca}>{producto.marca.nombre}</p>}
        <h3 className={styles.nombre}>
          <Link to={`/producto/${slug}`} onClick={alAbrir}>{producto.nombre}</Link>
        </h3>
        <p className={styles.precios}>
          <span className={styles.precio}>{"$\u202F"}{producto.precio.toLocaleString("es-CL")}</span>
          {enOferta && (
            <>
              <span className={styles.precioAntes}>{"$\u202F"}{producto.precioAnterior.toLocaleString("es-CL")}</span>
              <span className={styles.descuento}>−{descuento}%</span>
            </>
          )}
        </p>
      </div>
      <div className={styles.acciones}>
        <button
          type="button"
          className={styles.agregar}
          onClick={() => agregarAlCarrito(producto)}
          aria-label={`Agregar ${producto.nombre} al carrito`}
        >
          Agregar
        </button>
        <button
          type="button"
          className={styles.quitar}
          onClick={alternarCorazon}
          aria-label={`Quitar ${producto.nombre} de favoritos`}
          title="Quitar de favoritos"
        >
          <Icono nombre="corazon" relleno />
        </button>
      </div>
    </li>
  );
}

// Lista de deseos del cliente. Carga las tarjetas completas desde la API y las
// filtra por el set del contexto: quitar un favorito con el corazón hace
// desaparecer la tarjeta al instante, sin recargar.
function Favoritos() {
  const { esFavorito, sincronizarIds } = useFavoritos();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    obtenerFavoritos()
      .then(({ data, ids }) => {
        if (!vigente) return;
        setProductos(data);
        // El set del contexto queda igual a lo recién cargado (verdad del server).
        sincronizarIds(ids);
      })
      .catch((errorSolicitud) => {
        if (vigente) setError(errorSolicitud.message || "No pudimos cargar tus favoritos.");
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [sincronizarIds]);

  const visibles = productos.filter((producto) => esFavorito(producto.id));

  return (
    <CuentaShell seccion="Favoritos">
      <div className={styles.contenido}>
        <header className={styles.encabezado}>
          <h1>Favoritos</h1>
          {!cargando && !error && visibles.length > 0 && (
            <p className={styles.subtitulo}>
              {visibles.length} {visibles.length === 1 ? "producto guardado" : "productos guardados"}
            </p>
          )}
        </header>

        {error && <p className={styles.error} role="alert">{error}</p>}

        {cargando ? (
          <p className={styles.estado}>Cargando tus favoritos…</p>
        ) : visibles.length === 0 ? (
          <div className={styles.vacio}>
            <span className={styles.iconoVacio} aria-hidden="true">
              <Icono nombre="corazon" />
            </span>
            <h2>Aún no tienes favoritos</h2>
            <p>Toca el corazón en cualquier producto para guardarlo aquí y encontrarlo rápido.</p>
            <Link to="/#catalogo" className={styles.enlaceCatalogo}>Explorar el catálogo</Link>
          </div>
        ) : (
          <ul className={styles.lista}>
            {visibles.map((producto) => (
              <FilaFavorito key={producto.id} producto={producto} />
            ))}
          </ul>
        )}
      </div>
    </CuentaShell>
  );
}

export default Favoritos;
