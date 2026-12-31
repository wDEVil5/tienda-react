import { useEffect } from "react";
import styles from "./Toast.module.css";
import { useCarritoContext } from "../context/CarritoContext.jsx";
import Icono from "./Icono.jsx";
import ImagenProducto from "./ImagenProducto.jsx";

const DURACION_MS = 2600; // aviso simple
const DURACION_ACCION_MS = 5000; // con botón: más tiempo para reaccionar

function Toast({
  ubicacion = "global",
  soloAccion = false,
  ocultarSiAccion = false,
  onVerCarrito,
}) {
  const { aviso, descartarAviso } = useCarritoContext();
  const visible =
    Boolean(aviso) &&
    !(soloAccion && !aviso.accion) &&
    // Con el drawer abierto el global se calla (el carrito ya muestra el cambio y el
    // aviso tapaba "Ir a pagar" en el celular). Solo pasan las advertencias.
    !(ocultarSiAccion && (aviso.accion || aviso.tipo !== "advertencia"));

  // App y Carrito montan su propia ubicación del toast. Estas banderas hacen
  // que un mismo aviso se muestre una sola vez: las eliminaciones van al drawer.

  // Un toast con acción ("Deshacer") vive más para dar tiempo a pulsarlo.
  const duracion = aviso?.accion ? DURACION_ACCION_MS : DURACION_MS;

  // Cada aviso NUEVO (referencia distinta) arranca un temporizador que lo borra
  // solo. El cleanup limpia el timer anterior: avisos seguidos reinician la cuenta.
  useEffect(() => {
    if (!visible) return;

    const id = setTimeout(descartarAviso, duracion);
    return () => clearTimeout(id);
  }, [visible, aviso, descartarAviso, duracion]);

  // Sin aviso, no renderizamos nada.
  if (!visible) return null;

  const esAdvertencia = aviso.tipo === "advertencia";
  const icono = aviso.accion
    ? "papelera"
    : esAdvertencia
      ? "alertaCirculo"
      : "checkCirculo";

  return (
    // key: un aviso nuevo remonta el toast y reinicia la entrada y la barra de tiempo.
    <div
      key={aviso.key}
      className={`${styles.toast} ${ubicacion === "carrito" ? styles.toastCarrito : ""}`}
      role={esAdvertencia ? "alert" : "status"}
    >
      {aviso.imagen ? (
        <span className={styles.miniaturaWrap}>
          <ImagenProducto className={styles.miniatura} src={aviso.imagen} alt="" />
        </span>
      ) : (
        <span
          className={`${styles.medallon} ${
            aviso.accion ? styles.medallonAccion : esAdvertencia ? styles.medallonAdvertencia : ""
          }`}
        >
          <Icono nombre={icono} />
        </span>
      )}
      <div className={styles.cuerpo}>
        {aviso.titulo && (
          <span className={styles.titulo}>
            <Icono nombre="checkCirculo" className={styles.iconoTitulo} />
            {aviso.titulo}
          </span>
        )}
        <span className={styles.texto}>{aviso.mensaje}</span>
      </div>
      {aviso.accion && (
        <button
          className={styles.accion}
          onClick={() => {
            aviso.accion.alHacer();
            descartarAviso();
          }}
        >
          {aviso.accion.texto}
        </button>
      )}
      {aviso.verCarrito && onVerCarrito && (
        <button
          className={styles.accion}
          onClick={() => {
            descartarAviso();
            onVerCarrito();
          }}
        >
          Ver carrito
        </button>
      )}
      <span
        className={`${styles.barra} ${aviso.accion ? styles.barraLarga : ""}`}
        aria-hidden="true"
      />
    </div>
  );
}

export default Toast;
