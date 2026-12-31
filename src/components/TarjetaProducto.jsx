import { Link } from "react-router-dom";
import styles from "./TarjetaProducto.module.css";
import ImagenProducto from "./ImagenProducto.jsx";
import { useCarritoContext } from "../context/CarritoContext.jsx";
import { useCorazonFavorito } from "../hooks/useCorazonFavorito.js";
import { useIrAProducto } from "../hooks/useIrAProducto.js";
import Icono from "./Icono.jsx";

function TarjetaProducto({ producto }) {
    const { agregarAlCarrito } = useCarritoContext();
    const { alClicProducto } = useIrAProducto();
    const slugProducto = producto.slug ?? producto.id;
    const { favorito, alternarCorazon } = useCorazonFavorito(producto);
    const enOferta = producto.precioAnterior !== null;

    // % de descuento derivado del precio anterior (se muestra en el badge).
    const descuento = enOferta
        ? Math.round((1 - producto.precio / producto.precioAnterior) * 100)
        : 0;
    const precioPorUnidad = producto.precioPorUnidad
        ? `$${producto.precioPorUnidad.monto.toLocaleString("es-CL")} x ${producto.precioPorUnidad.unidad}`
        : null;

    return (
        <article className={styles.tarjeta}>
            <div className={styles.imagenWrap}>
                <Link
                    to={`/producto/${slugProducto}`}
                    onClick={(evento) => alClicProducto(evento, slugProducto)}
                >
                    <ImagenProducto
                        className={styles.imagen}
                        src={producto.imagen}
                        alt={producto.nombre}
                    />
                </Link>
                {enOferta && <span className={styles.badge}>−{descuento}%</span>}
                <button
                    type="button"
                    className={`${styles.corazon} ${favorito ? styles.corazonActivo : ""}`}
                    onClick={alternarCorazon}
                    aria-pressed={favorito}
                    aria-label={favorito ? `Quitar ${producto.nombre} de favoritos` : `Agregar ${producto.nombre} a favoritos`}
                    title={favorito ? "Quitar de favoritos" : "Agregar a favoritos"}
                >
                    <Icono nombre="corazon" relleno={favorito} />
                </button>
            </div>

            <div className={styles.info}>
                {/* Marca (izq.) y calificación (der.) en una sola línea: la línea ya está
                    reservada, así que las estrellas no agregan altura a la tarjeta. */}
                <div className={styles.cabecera}>
                    <p className={styles.marca}>{producto.marca?.nombre ?? "\u00A0"}</p>
                    {/* Estrellas solo si hay reseñas: "sin calificar" repetido era ruido. */}
                    {producto.resenas?.conteo > 0 && producto.resenas.promedio !== null && (
                        <span
                            className={styles.calificacion}
                            aria-label={`Calificación ${producto.resenas.promedio.toFixed(1)} de 5, ${producto.resenas.conteo} reseñas`}
                        >
                            <i className="fa-solid fa-star" aria-hidden="true"></i>
                            <span className={styles.calificacionPromedio}>{producto.resenas.promedio.toFixed(1)}</span>
                            <span className={styles.calificacionConteo}>({producto.resenas.conteo})</span>
                        </span>
                    )}
                </div>
                <h3 className={styles.nombre}>
                    <Link
                        to={`/producto/${slugProducto}`}
                        onClick={(evento) => alClicProducto(evento, slugProducto)}
                    >
                        {producto.nombre}
                    </Link>
                </h3>
                <div className={styles.precios}>
                    <span className={styles.precio}>
                        {"$\u202F"}{producto.precio.toLocaleString("es-CL")}
                    </span>
                    {enOferta && (
                        <span className={styles.precioAntes}>
                            {"$\u202F"}{producto.precioAnterior.toLocaleString("es-CL")}
                        </span>
                    )}
                </div>
                {/* Siempre presente (vacío si no hay dato) para alinear el botón. */}
                <p className={styles.precioUnidad}>{precioPorUnidad ?? "\u00A0"}</p>
                <button
                    type="button"
                    className={styles.boton}
                    onClick={() => agregarAlCarrito(producto)}
                    aria-label={`Agregar ${producto.nombre} al carrito`}
                >
                    Agregar
                </button>
            </div>
        </article>
    );
}

export default TarjetaProducto;
