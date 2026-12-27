// Set de íconos propio de Sumarket. Todos comparten la misma firma: grilla de
// 24 px, trazo redondeado de 1.7 y un relleno tenue ("tinte") con el color del
// texto, que les da el aspecto de dos tonos sin necesitar un segundo color.
// Miden 1em: se dimensionan con font-size, igual que los íconos de fuente.
//
// Uso: <Icono nombre="carrito" /> · <Icono nombre="corazon" relleno />
import styles from "./Icono.module.css";

const ICONOS = {
  carrito: {
    tinte: "M6 8h13.5l-1.3 5.6a1.6 1.6 0 0 1-1.6 1.2H8.4a1.6 1.6 0 0 1-1.6-1.3L6 8Z",
    trazo: (
      <>
        <path d="M3 4h2.2l1.6 10.2a1.6 1.6 0 0 0 1.6 1.3h7.7a1.6 1.6 0 0 0 1.6-1.2L19.5 8H6" />
        <circle cx="9.5" cy="19.3" r="1.3" />
        <circle cx="16.5" cy="19.3" r="1.3" />
      </>
    ),
  },
  bolsa: {
    tinte: "M5.5 8.5h13l-1 11a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4l-1-11Z",
    trazo: (
      <>
        <path d="M5.5 8.5h13l-1 11a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4l-1-11Z" />
        <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
      </>
    ),
  },
  usuario: {
    tinte: "M12 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
    trazo: (
      <>
        <circle cx="12" cy="8.5" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
      </>
    ),
  },
  escudo: {
    tinte: "M12 3l7 2.6v5.6c0 4.4-2.9 8-7 9.8-4.1-1.8-7-5.4-7-9.8V5.6L12 3Z",
    trazo: (
      <>
        <path d="M12 3l7 2.6v5.6c0 4.4-2.9 8-7 9.8-4.1-1.8-7-5.4-7-9.8V5.6L12 3Z" />
        <path d="m8.9 12 2.2 2.2 4-4.2" />
      </>
    ),
  },
  candado: {
    tinte: "M8 10.5h8a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3Z",
    trazo: (
      <>
        <rect x="5" y="10.5" width="14" height="10" rx="3" />
        <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.2" />
      </>
    ),
  },
  billetera: {
    tinte: "M6.5 6.5h11A3 3 0 0 1 20.5 9.5v7a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z",
    trazo: (
      <>
        <rect x="3.5" y="6.5" width="17" height="13" rx="3" />
        <path d="M6.5 6.5 15 4a1.5 1.5 0 0 1 1.9 1.4v1.1" />
        <path d="M16.5 13h4v3.5h-4a1.75 1.75 0 0 1 0-3.5Z" />
      </>
    ),
  },
  recibo: {
    tinte: "M6 3.5h12v17l-2.4-1.7-2.2 1.7-1.4-1.7-1.4 1.7-2.2-1.7L6 20.5v-17Z",
    trazo: (
      <>
        <path d="M6 3.5h12v17l-2.4-1.7-2.2 1.7-1.4-1.7-1.4 1.7-2.2-1.7L6 20.5v-17Z" />
        <path d="M9.5 8.5h5M9.5 12h5" />
      </>
    ),
  },
  caja: {
    tinte: "M4 7.5l8-4 8 4-8 4-8-4Z",
    trazo: (
      <>
        <path d="M12 3.5l8 4v9l-8 4-8-4v-9l8-4Z" />
        <path d="M4 7.5l8 4 8-4M12 11.5v9" />
      </>
    ),
  },
  camion: {
    tinte: "M4.5 6H13.5A1.5 1.5 0 0 1 15 7.5V15.5H3V7.5A1.5 1.5 0 0 1 4.5 6Z",
    trazo: (
      <>
        <path d="M4.5 6H13.5A1.5 1.5 0 0 1 15 7.5V15.5H3V7.5A1.5 1.5 0 0 1 4.5 6Z" />
        <path d="M15 9.5h3.2l2.8 3v3h-6" />
        <circle cx="7.5" cy="17.5" r="1.8" />
        <circle cx="17" cy="17.5" r="1.8" />
      </>
    ),
  },
  tienda: {
    tinte: "M4 9.5 5.5 4.5h13L20 9.5a2.6 2.6 0 0 1-4.7 1.5 2.6 2.6 0 0 1-4.7 0A2.6 2.6 0 0 1 4 9.5Z",
    trazo: (
      <>
        <path d="M4 9.5 5.5 4.5h13L20 9.5a2.6 2.6 0 0 1-4.7 1.5 2.6 2.6 0 0 1-4.7 0A2.6 2.6 0 0 1 4 9.5Z" />
        <path d="M5.5 12v8h13v-8M10 20v-4h4v4" />
      </>
    ),
  },
  ubicacion: {
    tinte: "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11Z",
    trazo: (
      <>
        <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11Z" />
        <circle cx="12" cy="10" r="2.3" />
      </>
    ),
  },
  reloj: {
    tinte: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z",
    trazo: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 1.8" />
      </>
    ),
  },
  check: { trazo: <path d="m5 12.5 4.5 4.5L19 7.5" /> },
  checkCirculo: {
    tinte: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z",
    trazo: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m8.5 12.3 2.4 2.4 4.6-4.9" />
      </>
    ),
  },
  cerrar: { trazo: <path d="M6 6l12 12M18 6 6 18" /> },
  alerta: {
    tinte: "M12 4 21 19.5H3L12 4Z",
    trazo: (
      <>
        <path d="M12 4 21 19.5H3L12 4Z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
  },
  alertaCirculo: {
    tinte: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z",
    trazo: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.8v5M12 16.2h.01" />
      </>
    ),
  },
  info: {
    tinte: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z",
    trazo: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11v5.2M12 7.8h.01" />
      </>
    ),
  },
  ayuda: {
    tinte: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z",
    trazo: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M9.7 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.7M12 16.6h.01" />
      </>
    ),
  },
  flechaIzq: { trazo: <path d="M19 12H5M11 6l-6 6 6 6" /> },
  flechaDer: { trazo: <path d="M5 12h14M13 6l6 6-6 6" /> },
  chevronIzq: { trazo: <path d="m14.5 6-6 6 6 6" /> },
  chevronDer: { trazo: <path d="m9.5 6 6 6-6 6" /> },
  chevronAbajo: { trazo: <path d="m6 9.5 6 6 6-6" /> },
  corazon: {
    tinte: "M12 20.2s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10Z",
    trazo: <path d="M12 20.2s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10Z" />,
  },
  compartir: {
    trazo: <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />,
  },
  reintentar: { trazo: <path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 4.5v4h-4" /> },
  imagen: {
    tinte: "M6.5 5h11A3 3 0 0 1 20.5 8v8a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z",
    trazo: (
      <>
        <rect x="3.5" y="5" width="17" height="14" rx="3" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="m4 17 4.5-4.5 3.5 3 3-3L20 17" />
      </>
    ),
  },
  brujula: {
    tinte: "m15.5 8.5-2 5-5 2 2-5 5-2Z",
    trazo: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </>
    ),
  },
  archivoX: {
    tinte: "M7 3.5h6.5L18 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z",
    trazo: (
      <>
        <path d="M7 3.5h6.5L18 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM13.5 3.5V8H18" />
        <path d="m9.7 12.7 4.6 4.6m0-4.6-4.6 4.6" />
      </>
    ),
  },
  panel: {
    tinte: "M6 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
    trazo: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="2" />
        <rect x="13" y="4" width="7" height="7" rx="2" />
        <rect x="4" y="13" width="7" height="7" rx="2" />
        <rect x="13" y="13" width="7" height="7" rx="2" />
      </>
    ),
  },
  capas: {
    tinte: "M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z",
    trazo: (
      <>
        <path d="M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z" />
        <path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5l8.5 4.5 8.5-4.5" />
      </>
    ),
  },
  usuarios: {
    tinte: "M9 5.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
    trazo: (
      <>
        <circle cx="9" cy="8.5" r="3" />
        <path d="M3.5 19.5c.6-3 2.8-4.7 5.5-4.7s4.9 1.7 5.5 4.7M15.5 5.7a3 3 0 0 1 0 5.6M17 14.9c1.9.5 3.1 2 3.5 4.6" />
      </>
    ),
  },
  paleta: {
    tinte: "M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.8 16.7 3.5 12 3.5Z",
    trazo: (
      <>
        <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.8 16.7 3.5 12 3.5Z" />
        <path d="M7.8 11.5h.01M10 7.6h.01M14.4 7.6h.01" />
      </>
    ),
  },
  documento: {
    tinte: "M7 3.5h6.5L18 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z",
    trazo: (
      <>
        <path d="M7 3.5h6.5L18 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM13.5 3.5V8H18" />
        <path d="M9 12.5h6M9 16h4" />
      </>
    ),
  },
  etiqueta: {
    tinte: "M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7l8.3 8.3a2 2 0 0 1 0 2.8l-5.9 5.9a2 2 0 0 1-2.8 0L3.5 12.2Z",
    trazo: (
      <>
        <path d="M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7l8.3 8.3a2 2 0 0 1 0 2.8l-5.9 5.9a2 2 0 0 1-2.8 0L3.5 12.2Z" />
        <circle cx="8" cy="8" r="1.3" />
      </>
    ),
  },
  carpeta: {
    tinte: "M3.5 7.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z",
    trazo: <path d="M3.5 7.5a2 2 0 0 1 2-2H10l2 2.5h6.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z" />,
  },
  estrella: {
    tinte: "m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8L12 3.8Z",
    trazo: <path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8L12 3.8Z" />,
  },
  externo: { trazo: <path d="M7 17 17 7M9 7h8v8" /> },
  papelera: {
    trazo: (
      <path d="M5 7h14M9.5 7V4.8h5V7M7 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4L17 7M10.2 11v5.5M13.8 11v5.5" />
    ),
  },
};

function Icono({ nombre, relleno = false, className, ...resto }) {
  const icono = ICONOS[nombre];
  if (!icono) return null;

  return (
    <svg
      className={className ? `${styles.ico} ${className}` : styles.ico}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...resto}
    >
      {icono.tinte && (
        <path d={icono.tinte} fill="currentColor" fillOpacity={relleno ? 1 : 0.13} stroke="none" />
      )}
      {icono.trazo}
    </svg>
  );
}

export default Icono;
