import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CuentaShell from "../components/CuentaShell.jsx";
import ImagenProducto from "../components/ImagenProducto.jsx";
import { useCuenta } from "../context/CuentaContext.jsx";
import { useRepetirPedido } from "../hooks/useRepetirPedido.js";
import { listarDireccionesCuenta, listarPedidosCuenta } from "../services/cuentaApi.js";
import styles from "./MiCuenta.module.css";
import Icono from "../components/Icono.jsx";

const ESTADOS_EN_CURSO = new Set(["PENDIENTE", "PREPARANDO", "LISTO_PARA_RETIRO", "ENVIADO"]);

const etiquetasEstado = {
  PENDIENTE: "pendiente de pago",
  PREPARANDO: "en preparación",
  LISTO_PARA_RETIRO: "listo para retiro",
  ENVIADO: "enviado",
  ENTREGADO: "entregado",
  CANCELADO: "cancelado",
};

function formatearCLP(monto) {
  return `$${Number(monto ?? 0).toLocaleString("es-CL")}`;
}

function formatearFecha(fecha) {
  const valor = new Date(fecha);
  return Number.isNaN(valor.valueOf())
    ? ""
    : valor.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
}

function esDelMesActual(fecha) {
  const fechaPedido = new Date(fecha);
  const hoy = new Date();
  return (
    !Number.isNaN(fechaPedido.valueOf()) &&
    fechaPedido.getFullYear() === hoy.getFullYear() &&
    fechaPedido.getMonth() === hoy.getMonth()
  );
}

// Resumen (dashboard) de la cuenta: métricas, último pedido y dirección
// predeterminada. La gestión vive en sus propias secciones (Direcciones, Datos).
function MiCuenta() {
  const { cliente } = useCuenta();
  const { repetirPorId, repitiendoId } = useRepetirPedido();
  const [direcciones, setDirecciones] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    Promise.all([listarDireccionesCuenta(), listarPedidosCuenta()])
      .then(([direccionesCuenta, respuestaPedidos]) => {
        if (!vigente) return;
        setDirecciones(direccionesCuenta ?? []);
        setPedidos(respuestaPedidos?.data ?? []);
      })
      .catch(() => {
        if (vigente) setError("No pudimos cargar los datos de tu cuenta.");
      })
      .finally(() => {
        if (vigente) setCargandoDatos(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const resumen = useMemo(() => {
    const pedidosEnCurso = pedidos.filter((pedido) => ESTADOS_EN_CURSO.has(pedido.estado));
    const pedidosDelMes = pedidos.filter((pedido) => esDelMesActual(pedido.createdAt));
    const totalMes = pedidosDelMes.reduce((total, pedido) => total + pedido.total, 0);
    const ultimoPedido = [...pedidos].sort(
      (a, b) => new Date(b.createdAt).valueOf() - new Date(a.createdAt).valueOf(),
    )[0];
    return { pedidosEnCurso, pedidosDelMes, totalMes, ultimoPedido };
  }, [pedidos]);

  const pedidoActivo = resumen.pedidosEnCurso[0];
  const ultimoPedido = resumen.ultimoPedido;
  // Si el último pedido es el mismo que se está siguiendo, no se repite en otra tarjeta.
  const mostrarUltimo = ultimoPedido && ultimoPedido.id !== pedidoActivo?.id;
  const direccionPredeterminada = direcciones.find((d) => d.predeterminada) ?? direcciones[0] ?? null;

  const botonRepetir = (pedido) =>
    pedido.estado !== "CANCELADO" && (
      <button
        type="button"
        className={styles.botonSecundario}
        onClick={() => repetirPorId(pedido.id)}
        disabled={repitiendoId === pedido.id}
      >
        <Icono nombre="reintentar" />
        {repitiendoId === pedido.id ? "Agregando…" : "Repetir pedido"}
      </button>
    );

  return (
    <CuentaShell seccion="Resumen">
      <div className={styles.contenido}>
        <h1 className={styles.soloLectores} id="titulo-cuenta">Resumen de {cliente?.nombre}</h1>

        {error && <p className={styles.error} role="alert">{error}</p>}

        {/* Seguimiento: el pedido en curso con su línea de avance. */}
        {pedidoActivo ? (
          <section className={styles.seguimiento} aria-labelledby="titulo-seguimiento">
            <div className={styles.seguimientoCabecera}>
              <div>
                <p className={styles.eyebrow}>Pedido en curso</p>
                <h2 id="titulo-seguimiento">#SE-{pedidoActivo.numero}</h2>
                <p className={styles.seguimientoMeta}>
                  {formatearFecha(pedidoActivo.createdAt)} · {formatearCLP(pedidoActivo.total)} ·{" "}
                  {pedidoActivo.modalidad === "DESPACHO" ? "Despacho a domicilio" : "Retiro en tienda"}
                </p>
              </div>
              <div className={styles.seguimientoAcciones}>
                {botonRepetir(pedidoActivo)}
                <Link className={styles.botonPrimario} to={`/mi-cuenta/pedidos/${pedidoActivo.id}`}>
                  Ver detalle
                </Link>
              </div>
            </div>
            <Avance pedido={pedidoActivo} />
          </section>
        ) : (
          <section className={styles.sinCurso} aria-labelledby="titulo-seguimiento">
            <span className={styles.sinCursoIcono} aria-hidden="true"><Icono nombre="bolsa" /></span>
            <div>
              <h2 id="titulo-seguimiento">No tienes pedidos en curso</h2>
              <p>Cuando compres, aquí verás cada paso: preparación, despacho o retiro y entrega.</p>
            </div>
            <Link className={styles.botonPrimario} to="/catalogo">Ir al catálogo</Link>
          </section>
        )}

        <div className={styles.metricas} aria-busy={cargandoDatos}>
          <article className={styles.metrica}>
            <span className={styles.metricaIcono} aria-hidden="true"><Icono nombre="camion" /></span>
            <p className={styles.metricaEtiqueta}>En curso</p>
            <strong>{resumen.pedidosEnCurso.length}</strong>
            <span className={styles.metricaNota}>
              {resumen.pedidosEnCurso.length === 1 ? "pedido activo" : "pedidos activos"}
            </span>
          </article>
          <article className={styles.metrica}>
            <span className={styles.metricaIcono} aria-hidden="true"><Icono nombre="billetera" /></span>
            <p className={styles.metricaEtiqueta}>Gastado este mes</p>
            <strong>{formatearCLP(resumen.totalMes)}</strong>
            <span className={styles.metricaNota}>
              {resumen.pedidosDelMes.length} {resumen.pedidosDelMes.length === 1 ? "pedido" : "pedidos"}
            </span>
          </article>
          <article className={styles.metrica}>
            <span className={styles.metricaIcono} aria-hidden="true"><Icono nombre="recibo" /></span>
            <p className={styles.metricaEtiqueta}>Total de pedidos</p>
            <strong>{pedidos.length}</strong>
            <span className={styles.metricaNota}>desde que creaste tu cuenta</span>
          </article>
        </div>

        <div className={styles.dosColumnas}>
          {mostrarUltimo && (
            <section className={styles.tarjeta} aria-labelledby="titulo-ultimo-pedido">
              <div className={styles.tarjetaCabecera}>
                <h2 id="titulo-ultimo-pedido">Tu último pedido</h2>
                <Link className={styles.enlace} to="/mi-cuenta/pedidos">Ver todos</Link>
              </div>
              {ultimoPedido.previsualizaciones?.length > 0 && (
                <div className={styles.miniaturas}>
                  {ultimoPedido.previsualizaciones.map((imagen, indice) => (
                    <span className={styles.miniatura} key={`${imagen.url}-${indice}`}>
                      <ImagenProducto src={imagen.url} alt={imagen.textoAlternativo || "Producto del pedido"} className={styles.miniaturaImg} />
                    </span>
                  ))}
                </div>
              )}
              <p className={styles.ultimoLinea}>
                <strong>#SE-{ultimoPedido.numero}</strong>
                <span className={`${styles.estado} ${styles[`estado${ultimoPedido.estado}`] || ""}`}>
                  {etiquetasEstado[ultimoPedido.estado] ?? "registrado"}
                </span>
              </p>
              <p className={styles.ultimoMeta}>{formatearFecha(ultimoPedido.createdAt)} · {formatearCLP(ultimoPedido.total)}</p>
              <div className={styles.tarjetaAcciones}>
                {botonRepetir(ultimoPedido)}
                <Link className={styles.enlace} to={`/mi-cuenta/pedidos/${ultimoPedido.id}`}>Ver detalle →</Link>
              </div>
            </section>
          )}

          <section className={styles.tarjeta} aria-labelledby="titulo-direccion-predeterminada">
            <div className={styles.tarjetaCabecera}>
              <h2 id="titulo-direccion-predeterminada">Dirección predeterminada</h2>
              <Link className={styles.enlace} to="/mi-cuenta/direcciones">Gestionar</Link>
            </div>
            {direccionPredeterminada ? (
              <div className={styles.direccion}>
                <span className={styles.direccionIcono} aria-hidden="true"><Icono nombre="ubicacion" /></span>
                <div>
                  <strong>{direccionPredeterminada.etiqueta || "Dirección"}</strong>
                  <p>{[direccionPredeterminada.calle, direccionPredeterminada.depto].filter(Boolean).join(", ")}</p>
                  <p>{[direccionPredeterminada.comuna, direccionPredeterminada.region].filter(Boolean).join(", ")}</p>
                </div>
              </div>
            ) : (
              <div className={styles.direccionVacia}>
                <span className={styles.direccionIcono} aria-hidden="true"><Icono nombre="ubicacion" /></span>
                <p>Guarda una dirección y el checkout la completa por ti.</p>
                <Link className={styles.botonSecundario} to="/mi-cuenta/direcciones">Agregar dirección</Link>
              </div>
            )}
          </section>
        </div>

        <nav className={styles.atajos} aria-label="Atajos">
          <Link to="/mi-cuenta/favoritos">
            <Icono nombre="corazon" />
            <span><strong>Mis favoritos</strong>Lo que guardaste para después</span>
          </Link>
          <Link to="/como-comprar">
            <Icono nombre="ayuda" />
            <span><strong>Cómo comprar</strong>Pasos, pagos y despacho</span>
          </Link>
          <Link to="/mi-cuenta/datos">
            <Icono nombre="escudo" />
            <span><strong>Datos y seguridad</strong>Contraseña y preferencias</span>
          </Link>
        </nav>
      </div>
    </CuentaShell>
  );
}

// Línea de avance del pedido. Los pasos dependen de la modalidad: despacho pasa por
// "En camino", retiro por "Listo para retiro". Un estado desconocido deja todo pendiente.
function Avance({ pedido }) {
  const pasos = [
    { estado: "PENDIENTE", etiqueta: "Pedido recibido", icono: "recibo" },
    { estado: "PREPARANDO", etiqueta: "Preparando", icono: "caja" },
    pedido.modalidad === "DESPACHO"
      ? { estado: "ENVIADO", etiqueta: "En camino", icono: "camion" }
      : { estado: "LISTO_PARA_RETIRO", etiqueta: "Listo para retiro", icono: "tienda" },
    { estado: "ENTREGADO", etiqueta: "Entregado", icono: "checkCirculo" },
  ];
  const actual = Math.max(0, pasos.findIndex((paso) => paso.estado === pedido.estado));

  return (
    <ol className={styles.avance} aria-label={`Estado del pedido: ${etiquetasEstado[pedido.estado] ?? pedido.estado}`}>
      {pasos.map((paso, indice) => (
        <li
          key={paso.estado}
          className={`${styles.paso} ${indice < actual ? styles.pasoHecho : ""} ${indice === actual ? styles.pasoActual : ""}`}
          aria-current={indice === actual ? "step" : undefined}
        >
          <span className={styles.pasoIcono} aria-hidden="true"><Icono nombre={paso.icono} /></span>
          <span className={styles.pasoEtiqueta}>{paso.etiqueta}</span>
        </li>
      ))}
    </ol>
  );
}

export default MiCuenta;
