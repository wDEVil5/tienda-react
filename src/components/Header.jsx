import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styles from "./Header.module.css";
import { useCarritoContext } from "../context/CarritoContext.jsx";
import { useCuenta } from "../context/CuentaContext.jsx";
import { useCarga } from "../context/CargaContext.jsx";
import { useAccesoModal } from "../context/AccesoModalContext.jsx";
import { obtenerCatalogo } from "../services/productosApi.js";
import { fetchSilencioso } from "../lib/sondaDeRed.js";
import { useIrAProducto } from "../hooks/useIrAProducto.js";
import BarraProgreso from "./BarraProgreso.jsx";
import Icono from "./Icono.jsx";

// Íconos lineales (1.5px) recreados como SVG inline: sin dependencia de Font
// Awesome y sin emoji, como pide la dirección visual. Heredan currentColor.
function Svg({ children, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
const IconoChevronDer = () => (
  <Svg size={14}>
    <path d="m9 6 6 6-6 6" />
  </Svg>
);
const IconoLupa = () => (
  <Svg size={16}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </Svg>
);
// Enlaces del segundo piso (además del desplegable de Categorías).
const NAV = [
  { etiqueta: "Inicio", hash: "/" },
  { etiqueta: "Catálogo", hash: "/catalogo" },
  { etiqueta: "Ofertas", hash: "/ofertas" },
  { etiqueta: "Cómo comprar", hash: "/como-comprar" },
  { etiqueta: "Nosotros", hash: "/nosotros" },
];

// Al condensarse, el header pierde el piso 2 (74 px). Si la ventana entre los dos
// umbrales fuera menor que eso, el cambio de alto reajustaría el scroll y el estado
// oscilaría sin parar: la ventana (130 px) debe ser siempre mayor que ese alto.
const UMBRAL_CONDENSADO_ENTRADA = 150;
const UMBRAL_CONDENSADO_SALIDA = 20;

// Búsquedas recientes: se guardan en el navegador (no en el backend) porque son
// una comodidad local del dispositivo, no dato de negocio. Máximo 6, sin repetir.
const CLAVE_RECIENTES = "sumarket.busquedasRecientes";
const MAX_RECIENTES = 6;

// Autocompletar: se dispara desde 2 caracteres (1 casi siempre calza medio
// catálogo) con un pequeño retardo para no pedir en cada tecla. Pocas
// sugerencias mantienen el panel legible y la respuesta liviana.
const MIN_CARACTERES_SUGERENCIA = 2;
const MAX_SUGERENCIAS = 6;
const RETARDO_SUGERENCIA_MS = 180;

function leerRecientes() {
  if (typeof localStorage === "undefined") return [];
  try {
    const bruto = JSON.parse(localStorage.getItem(CLAVE_RECIENTES) ?? "[]");
    return Array.isArray(bruto)
      ? bruto.filter((t) => typeof t === "string" && t.trim()).slice(0, MAX_RECIENTES)
      : [];
  } catch {
    return [];
  }
}

function guardarRecientes(lista) {
  try {
    localStorage.setItem(CLAVE_RECIENTES, JSON.stringify(lista));
  } catch {
    /* almacenamiento lleno o bloqueado: la búsqueda igual funciona */
  }
}

function Header({
  categorias = [],
  busqueda = "",
  onBuscar,
  onAbrirCarrito,
  onAbrirAcceso,
}) {
  const { totalItems } = useCarritoContext();
  const { estaAutenticado, cliente, cerrarSesion } = useCuenta();
  const { activa: cargaActiva } = useCarga();
  const { irAProducto: irAProductoConCarga } = useIrAProducto();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const { abrirAcceso } = useAccesoModal();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cuentaAbierta, setCuentaAbierta] = useState(false);
  const [categoriasAbierto, setCategoriasAbierto] = useState(false);
  const [categoriaActiva, setCategoriaActiva] = useState("");
  // Estado condensado: el valor inicial se calcula del scroll actual para no
  // hacer un setState sincrónico dentro del efecto (solo suscribimos el listener).
  const [condensado, setCondensado] = useState(
    () => typeof window !== "undefined" && window.scrollY > UMBRAL_CONDENSADO_ENTRADA,
  );
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [recientes, setRecientes] = useState(leerRecientes);
  const [sugerencias, setSugerencias] = useState([]);
  const [cargandoSugerencias, setCargandoSugerencias] = useState(false);
  const cuentaRef = useRef(null);
  const botonCuentaRef = useRef(null);
  const panelCuentaRef = useRef(null);
  const categoriasRef = useRef(null);
  const buscadorRef = useRef(null);
  // "Lo más buscado": accesos rápidos a las primeras categorías del catálogo (no
  // inventamos analítica de búsquedas; usamos las secciones reales de la tienda).
  const populares = categorias.slice(0, 6);
  // Término efectivo para autocompletar (sin espacios de borde). El input está
  // controlado por el padre, así que basta con observar la prop `busqueda`.
  const terminoBusqueda = busqueda.trim();
  const mostrandoSugerencias = terminoBusqueda.length >= MIN_CARACTERES_SUGERENCIA;
  const [posicionCuenta, setPosicionCuenta] = useState({ top: 0, left: 0 });
  const cerrarMenu = () => setMenuAbierto(false);
  const cerrarCuenta = () => setCuentaAbierta(false);
  // El perfil guarda el nombre completo; en la cabecera usamos solo el primero
  // para que el acceso conserve una anchura estable y sea más personal.
  const etiquetaCuenta = estaAutenticado && cliente?.nombre?.trim()
    ? cliente.nombre.trim().split(/\s+/)[0]
    : "Mi cuenta";

  // El panel se monta en document.body para que ningún recorte de sus ancestros
  // corte sus opciones. Estas coordenadas lo conservan anclado al botón.
  const actualizarPosicionCuenta = useCallback(() => {
    const boton = botonCuentaRef.current;
    if (!boton) return;

    const rectangulo = boton.getBoundingClientRect();
    const anchoPanel = 300;
    const margenViewport = 16;
    setPosicionCuenta({
      top: rectangulo.bottom + 12,
      left: Math.max(
        margenViewport,
        Math.min(rectangulo.right - anchoPanel, window.innerWidth - anchoPanel - margenViewport),
      ),
    });
  }, []);

  // El margen entre entrada y salida evita parpadeos cuando el header cambia
  // de alto. requestAnimationFrame limita la lectura de scroll a un frame.
  useEffect(() => {
    let frame = null;

    const actualizarCondensado = () => {
      frame = null;
      const posicion = window.scrollY;

      setCondensado((actual) => {
        if (actual) return posicion > UMBRAL_CONDENSADO_SALIDA;
        return posicion >= UMBRAL_CONDENSADO_ENTRADA;
      });
    };

    const alScroll = () => {
      setCategoriasAbierto((abierto) => (abierto ? false : abierto));
      if (frame === null) frame = window.requestAnimationFrame(actualizarCondensado);
    };

    actualizarCondensado();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", alScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Autocompletar en vivo. Todo el setState vive dentro del temporizador (nunca
  // sincrónico en el cuerpo del efecto) para no infringir la regla de hooks. El
  // flag `vigente` descarta respuestas de un término ya obsoleto (carreras).
  useEffect(() => {
    if (!buscadorAbierto) return undefined;
    let vigente = true;
    const temporizador = setTimeout(() => {
      if (terminoBusqueda.length < MIN_CARACTERES_SUGERENCIA) {
        if (vigente) {
          setSugerencias([]);
          setCargandoSugerencias(false);
        }
        return;
      }
      setCargandoSugerencias(true);
      // Silencioso: el autocompletar no debe mover la barra de progreso global
      // (dispararía un parpadeo por cada pausa al tipear).
      obtenerCatalogo({ busqueda: terminoBusqueda, limit: MAX_SUGERENCIAS, orden: "relevancia", fetchImpl: fetchSilencioso })
        .then((resultado) => {
          if (!vigente) return;
          setSugerencias(resultado.productos ?? []);
          setCargandoSugerencias(false);
        })
        .catch(() => {
          if (!vigente) return;
          setSugerencias([]);
          setCargandoSugerencias(false);
        });
    }, RETARDO_SUGERENCIA_MS);
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [buscadorAbierto, terminoBusqueda]);

  const agregarReciente = (termino) => {
    setRecientes((actuales) => {
      const sinDuplicado = actuales.filter((t) => t.toLowerCase() !== termino.toLowerCase());
      const siguiente = [termino, ...sinDuplicado].slice(0, MAX_RECIENTES);
      guardarRecientes(siguiente);
      return siguiente;
    });
  };

  const quitarReciente = (termino) => {
    setRecientes((actuales) => {
      const siguiente = actuales.filter((t) => t !== termino);
      guardarRecientes(siguiente);
      return siguiente;
    });
  };

  // Ejecuta una búsqueda de texto: la recuerda y abre la página de resultados.
  const ejecutarBusqueda = (termino) => {
    const limpio = termino.trim();
    if (!limpio) return;
    onBuscar?.(limpio);
    agregarReciente(limpio);
    setBuscadorAbierto(false);
    navegar(`/buscar?q=${encodeURIComponent(limpio)}`);
  };

  const cambiarBusquedaHeader = (evento) => {
    const valor = evento.target.value;
    setSugerencias([]);
    setCargandoSugerencias(valor.trim().length >= MIN_CARACTERES_SUGERENCIA);
    onBuscar?.(valor);
  };

  const buscarEnCatalogo = (evento) => {
    evento.preventDefault();
    ejecutarBusqueda(busqueda);
  };

  // Ir a la ficha desde una sugerencia con navegación retenida (cierra el panel).
  const irAProducto = (producto) => {
    if (!producto?.slug) return;
    setBuscadorAbierto(false);
    irAProductoConCarga(producto.slug);
  };

  // Navega a la página de una categoría o subcategoría (cierra menús abiertos).
  const irACategoria = (cat) => {
    if (!cat) return;
    setCategoriasAbierto(false);
    setBuscadorAbierto(false);
    cerrarMenu();
    navegar(`/categoria/${cat.slug}`);
  };

  const irASubcategoria = (cat, sub) => {
    if (!cat || !sub) return;
    setCategoriasAbierto(false);
    cerrarMenu();
    navegar(`/categoria/${cat.slug}?sub=${encodeURIComponent(sub.slug)}`);
  };

  const irASubcategoriaHija = (cat, sub, hija) => {
    if (!cat || !sub || !hija) return;
    setCategoriasAbierto(false);
    cerrarMenu();
    navegar(`/categoria/${cat.slug}?sub=${encodeURIComponent(sub.slug)}&nivel3=${encodeURIComponent(hija.slug)}`);
  };

  const cerrarCategorias = useCallback(() => {
    setCategoriasAbierto(false);
  }, []);

  // Abre el mega-menú y asegura una categoría activa (la primera por defecto).
  const abrirCategorias = () => {
    setCategoriasAbierto(true);
    setCategoriaActiva((actual) => actual || categorias[0]?.nombre || "");
  };

  // El menú de cuenta se cierra al hacer clic fuera o con Escape. Al estar
  // portaleado, tanto el botón como el panel deben considerarse "dentro".
  useEffect(() => {
    if (!cuentaAbierta) return undefined;
    const alClicFuera = (evento) => {
      const clicEnBoton = cuentaRef.current?.contains(evento.target);
      const clicEnPanel = panelCuentaRef.current?.contains(evento.target);
      if (!clicEnBoton && !clicEnPanel) {
        setCuentaAbierta(false);
      }
    };
    const alEscape = (evento) => {
      if (evento.key === "Escape") setCuentaAbierta(false);
    };
    actualizarPosicionCuenta();
    document.addEventListener("mousedown", alClicFuera);
    document.addEventListener("keydown", alEscape);
    window.addEventListener("resize", actualizarPosicionCuenta);
    window.addEventListener("scroll", actualizarPosicionCuenta, { passive: true });
    return () => {
      document.removeEventListener("mousedown", alClicFuera);
      document.removeEventListener("keydown", alEscape);
      window.removeEventListener("resize", actualizarPosicionCuenta);
      window.removeEventListener("scroll", actualizarPosicionCuenta);
    };
  }, [actualizarPosicionCuenta, cuentaAbierta]);

  // Cierre del panel de búsqueda (clic fuera / Escape).
  useEffect(() => {
    if (!buscadorAbierto) return undefined;
    const alClicFuera = (evento) => {
      if (!buscadorRef.current?.contains(evento.target)) setBuscadorAbierto(false);
    };
    const alEscape = (evento) => {
      if (evento.key === "Escape") setBuscadorAbierto(false);
    };
    document.addEventListener("mousedown", alClicFuera);
    document.addEventListener("keydown", alEscape);
    return () => {
      document.removeEventListener("mousedown", alClicFuera);
      document.removeEventListener("keydown", alEscape);
    };
  }, [buscadorAbierto]);

  // Cierre del desplegable de categorías (clic fuera / Escape).
  useEffect(() => {
    if (!categoriasAbierto) return undefined;
    const alClicFuera = (evento) => {
      if (!categoriasRef.current?.contains(evento.target)) cerrarCategorias();
    };
    const alEscape = (evento) => {
      if (evento.key === "Escape") cerrarCategorias();
    };
    document.addEventListener("mousedown", alClicFuera);
    document.addEventListener("keydown", alEscape);
    return () => {
      document.removeEventListener("mousedown", alClicFuera);
      document.removeEventListener("keydown", alEscape);
    };
  }, [categoriasAbierto, cerrarCategorias]);

  const contenidoCuenta = estaAutenticado ? (
    <>
      <p className={styles.cuentaTitulo}>Hola{cliente?.nombre ? `, ${cliente.nombre}` : ""}</p>
      <p className={styles.cuentaBeneficio}>Gestiona tus pedidos y tus datos.</p>
      <Link className={styles.cuentaAccionPrimaria} to="/mi-cuenta" role="menuitem" onClick={cerrarCuenta}>
        Ir a mi cuenta
      </Link>
      <button
        className={styles.cuentaAccionSecundaria}
        type="button"
        role="menuitem"
        onClick={() => {
          cerrarCuenta();
          cerrarSesion();
        }}
      >
        Cerrar sesión
      </button>
    </>
  ) : (
    <>
      <p className={styles.cuentaTitulo}>Entra a tu cuenta</p>
      <p className={styles.cuentaBeneficio}>
        Guarda tus productos habituales y repite el pedido en un clic.
      </p>
      <button
        className={styles.cuentaAccionPrimaria}
        type="button"
        role="menuitem"
        onClick={() => {
          cerrarCuenta();
          onAbrirAcceso?.();
        }}
      >
        Iniciar sesión
      </button>
      <button
        className={styles.cuentaAccionSecundaria}
        type="button"
        role="menuitem"
        onClick={() => {
          cerrarCuenta();
          onAbrirAcceso?.("registro");
        }}
      >
        Crear cuenta
      </button>
    </>
  );

  const alNavegar = () => {
    cerrarMenu();
  };

  // Enlace de la página actual (ruta + #ancla), para resaltarlo en la barra.
  const esActivo = (destino) => {
    const [ruta, ancla = ""] = destino.split("#");
    return ubicacion.pathname === ruta && ubicacion.hash === (ancla ? `#${ancla}` : "");
  };

  // Categoría activa y sus subcategorías (vienen en el objeto de categoría desde
  // GET /api/categorias). El panel derecho las agrupa como Jumbo.
  const categoriaActivaObj = categorias.find((c) => c.nombre === categoriaActiva) ?? null;
  const subcategoriasActivas = categoriaActivaObj?.subcategorias ?? [];

  return (
    <header className={`${styles.header} ${condensado ? styles.condensado : ""}`}>
      {/* El mega-menú no es un drawer, pero necesita separar visualmente el
          contenido que queda detrás. Se porta al body para cubrir la página sin
          quedar limitado por el header sticky; su z-index queda bajo el header. */}
      {categoriasAbierto && typeof document !== "undefined" && createPortal(
        <button
          type="button"
          className={styles.megaOverlay}
          aria-label="Cerrar menú de categorías"
          tabIndex={-1}
          onClick={() => setCategoriasAbierto(false)}
        />,
        document.body,
      )}

      {/* ---- Piso 1: identidad, buscador y acciones ---- */}
      <div className={styles.piso1}>
      <div className={styles.barra}>
        <Link to="/" className={styles.logo}>
          Sumarket
        </Link>

        <form className={styles.buscador} role="search" onSubmit={buscarEnCatalogo} ref={buscadorRef}>
          <span className={styles.buscadorLupa}>
            <IconoLupa />
          </span>
          <input
            type="text"
            placeholder="Busca productos, marcas o categorías"
            value={busqueda}
            onChange={cambiarBusquedaHeader}
            onFocus={() => setBuscadorAbierto(true)}
            aria-label="Buscar productos"
            aria-expanded={buscadorAbierto}
            aria-controls="sugerencias-busqueda"
          />
          {busqueda && (
            <button
              className={styles.buscadorLimpiar}
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                onBuscar?.("");
                buscadorRef.current?.querySelector("input")?.focus();
              }}
            >
              <Svg size={15}>
                <path d="m6 6 12 12M18 6 6 18" />
              </Svg>
            </button>
          )}
          <button className={styles.buscadorEnviar} type="submit" aria-label="Buscar">
            <IconoLupa />
          </button>

          {buscadorAbierto && (mostrandoSugerencias || recientes.length > 0 || populares.length > 0) && (
            <div id="sugerencias-busqueda" className={styles.buscadorPanel} role="dialog" aria-label="Sugerencias de búsqueda">
              {mostrandoSugerencias ? (
                <div className={styles.sugerencias}>
                  <button
                    type="button"
                    className={styles.sugerenciaBuscar}
                    onClick={() => ejecutarBusqueda(terminoBusqueda)}
                  >
                    <span className={styles.sugerenciaBuscarLupa}>
                      <IconoLupa />
                    </span>
                    <span>
                      Buscar <strong>“{terminoBusqueda}”</strong>
                    </span>
                  </button>
                  {cargandoSugerencias ? (
                    <p className={styles.sugerenciaVacio} role="status">Buscando productos…</p>
                  ) : sugerencias.length > 0 ? (
                    <ul className={styles.sugerenciaLista}>
                      {sugerencias.map((producto) => (
                        <li key={producto.slug}>
                          <button
                            type="button"
                            className={styles.sugerenciaItem}
                            onClick={() => irAProducto(producto)}
                          >
                            <span className={styles.sugerenciaImagen}>
                              {producto.imagen ? (
                                <img src={producto.imagen} alt="" loading="lazy" />
                              ) : null}
                            </span>
                            <span className={styles.sugerenciaTexto}>
                              <span className={styles.sugerenciaNombre}>{producto.nombre}</span>
                              {producto.marca?.nombre && (
                                <span className={styles.sugerenciaMarca}>{producto.marca.nombre}</span>
                              )}
                            </span>
                            <span className={styles.sugerenciaPrecio}>
                              {"$ "}{producto.precio.toLocaleString("es-CL")}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.sugerenciaVacio}>
                      No encontramos productos para “{terminoBusqueda}”. Pulsa Enter para ver los resultados.
                    </p>
                  )}
                </div>
              ) : (
                <>
              {recientes.length > 0 && (
                <div className={styles.buscadorCol}>
                  <p className={styles.buscadorColTitulo}>Búsqueda reciente</p>
                  <ul className={styles.recientesLista}>
                    {recientes.map((termino) => (
                      <li key={termino} className={styles.recienteItem}>
                        <button
                          type="button"
                          className={styles.recienteTexto}
                          onClick={() => ejecutarBusqueda(termino)}
                        >
                          {termino}
                        </button>
                        <button
                          type="button"
                          className={styles.recienteQuitar}
                          aria-label={`Quitar “${termino}”`}
                          onClick={() => quitarReciente(termino)}
                        >
                          <Svg size={14}>
                            <path d="M6 6l12 12M18 6 6 18" />
                          </Svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {populares.length > 0 && (
                <div className={styles.buscadorCol}>
                  <p className={styles.buscadorColTitulo}>Lo más buscado</p>
                  <div className={styles.chips}>
                    {populares.map((categoria) => (
                      <button
                        key={categoria.slug ?? categoria.nombre}
                        type="button"
                        className={styles.chip}
                        onClick={() => irACategoria(categoria)}
                      >
                        {categoria.nombre}
                      </button>
                    ))}
                  </div>
                </div>
              )}
                </>
              )}
            </div>
          )}
        </form>

        <div className={styles.acciones}>
          <button className={styles.carrito} type="button" onClick={onAbrirCarrito}>
            <Icono nombre="carrito" />
            <span className={styles.carritoTexto}>Carrito</span>
            <span className={styles.carritoContador} aria-label={`${totalItems} productos en el carrito`}>
              {totalItems}
            </span>
          </button>

          {/* Invitado: modal de acceso sobre la misma página (no la pantalla /mi-cuenta
              de "necesitas iniciar sesión"); al entrar, lo llevamos a sus favoritos. */}
          <button
            className={styles.favoritos}
            type="button"
            aria-label="Mis favoritos"
            onClick={() =>
              estaAutenticado
                ? navegar("/mi-cuenta/favoritos")
                : abrirAcceso({
                    mensaje: "Inicia sesión para ver y guardar tus productos favoritos.",
                    onExito: () => navegar("/mi-cuenta/favoritos"),
                  })
            }
          >
            <Icono nombre="corazon" />
          </button>
          <div className={styles.cuentaMenu} ref={cuentaRef}>
            <button
              ref={botonCuentaRef}
              className={styles.cuentaBoton}
              type="button"
              aria-haspopup="menu"
              aria-expanded={cuentaAbierta}
              aria-controls="menu-cuenta"
              onClick={() => {
                if (!cuentaAbierta) actualizarPosicionCuenta();
                setCuentaAbierta((abierta) => !abierta);
              }}
            >
              <Icono nombre="usuario" />
              <span className={styles.cuentaEtiqueta}>{etiquetaCuenta}</span>
            </button>
          </div>

          {/* Hamburguesa: solo móvil (CSS). */}
          <button
            className={styles.hamburguesa}
            type="button"
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            <Svg size={20}>
              {menuAbierto ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </Svg>
          </button>
        </div>
      </div>
      </div>

      {/* ---- Piso 2: navegación (se colapsa al bajar) ---- */}
      <div className={styles.barraNav}>
        <div className={styles.barraNavInner}>
          <div
            className={styles.categorias}
            ref={categoriasRef}
            onMouseEnter={abrirCategorias}
          >
            <button
              className={`${styles.categoriasBoton} ${categoriasAbierto ? styles.categoriasBotonActivo : ""}`}
              type="button"
              aria-haspopup="menu"
              aria-expanded={categoriasAbierto}
              onClick={() => (categoriasAbierto ? cerrarCategorias() : abrirCategorias())}
            >
              <Svg size={18}>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </Svg>
              <span>Categorías</span>
            </button>
            {categoriasAbierto && categorias.length > 0 && (
              <div className={styles.megaPanel} role="menu">
                <ul className={styles.megaCategorias}>
                  {categorias.map((categoria) => (
                    <li key={categoria.slug ?? categoria.nombre}>
                      <button
                        className={`${styles.megaCategoria} ${categoriaActiva === categoria.nombre ? styles.megaCategoriaActiva : ""}`}
                        type="button"
                        role="menuitem"
                        onMouseEnter={() => setCategoriaActiva(categoria.nombre)}
                        onFocus={() => setCategoriaActiva(categoria.nombre)}
                        onClick={() => irACategoria(categoria)}
                      >
                        <span className={styles.megaCategoriaNombre}>{categoria.nombre}</span>
                        <IconoChevronDer />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className={styles.megaContenido}>
                  <div className={styles.megaCabecera}>
                    <h3>{categoriaActiva}</h3>
                    <button
                      className={styles.megaVerTodo}
                      type="button"
                      onClick={() => irACategoria(categoriaActivaObj)}
                    >
                      Ver todo →
                    </button>
                  </div>
                  {subcategoriasActivas.length > 0 ? (
                    <div className={styles.megaSubs}>
                      {subcategoriasActivas.map((sub) => (
                        <section className={styles.megaGrupo} key={sub.slug ?? sub.id}>
                          <button className={styles.megaSubTitulo} type="button" onClick={() => irASubcategoria(categoriaActivaObj, sub)}>
                            {sub.nombre}
                          </button>
                          {(sub.subcategoriasHijas ?? []).length > 0 ? (
                            <div className={styles.megaHijas}>
                              {sub.subcategoriasHijas.slice(0, 5).map((hija) => (
                                <button key={hija.slug ?? hija.id} className={styles.megaSub} type="button" onClick={() => irASubcategoriaHija(categoriaActivaObj, sub, hija)}>
                                  {hija.nombre}
                                </button>
                              ))}
                              {sub.subcategoriasHijas.length > 5 && (
                                <button className={styles.megaSubVerTodo} type="button" onClick={() => irASubcategoria(categoriaActivaObj, sub)}>
                                  Ver todo →
                                </button>
                              )}
                            </div>
                          ) : <span className={styles.megaSinHijas}>Ver productos</span>}
                        </section>
                      ))}
                    </div>
                  ) : (
                    <p className={styles.megaVacio}>
                      Sin subcategorías.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <nav className={styles.navLinks} aria-label="Navegación principal">
            {NAV.map((item) => (
              <Link
                key={item.etiqueta}
                to={item.hash}
                className={`${styles.navLink} ${esActivo(item.hash) ? styles.navLinkActivo : ""}`}
                aria-current={esActivo(item.hash) ? "page" : undefined}
                onClick={() => alNavegar(item)}
              >
                {item.etiqueta}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Menú móvil: categorías + enlaces + acceso. Permanece montado para animar. */}
      <nav
        id="menu-movil"
        className={`${styles.menuMovil} ${menuAbierto ? styles.menuAbierto : ""}`}
        aria-label="Menú"
        aria-hidden={!menuAbierto}
        inert={menuAbierto ? undefined : ""}
      >
        {categorias.length > 0 && (
          <div className={styles.menuCategorias}>
            <p className={styles.menuTitulo}>Categorías</p>
            {categorias.map((categoria) => (
              <button
                key={categoria.slug ?? categoria.nombre}
                className={styles.menuLink}
                type="button"
                onClick={() => irACategoria(categoria)}
              >
                {categoria.nombre}
              </button>
            ))}
          </div>
        )}
        {NAV.map((item) => (
          <Link
            key={item.etiqueta}
            to={item.hash}
            className={styles.menuLink}
            onClick={() => alNavegar(item)}
          >
            {item.etiqueta}
          </Link>
        ))}
        <div className={styles.menuAcceso}>
          {estaAutenticado ? (
            <Link className={styles.menuEntrar} to="/mi-cuenta" onClick={cerrarMenu}>
              {etiquetaCuenta}
            </Link>
          ) : (
            <>
              <button
                className={styles.menuEntrar}
                type="button"
                onClick={() => {
                  cerrarMenu();
                  onAbrirAcceso?.();
                }}
              >
                Entrar
              </button>
              <button
                className={styles.menuCrear}
                type="button"
                onClick={() => {
                  cerrarMenu();
                  onAbrirAcceso?.("registro");
                }}
              >
                Crear cuenta
              </button>
            </>
          )}
        </div>
      </nav>

      {typeof document !== "undefined" && createPortal(
        <div
          id="menu-cuenta"
          ref={panelCuentaRef}
          className={`${styles.cuentaPanel} ${cuentaAbierta ? styles.cuentaPanelAbierto : ""}`}
          style={posicionCuenta}
          role="menu"
          aria-hidden={!cuentaAbierta}
          inert={cuentaAbierta ? undefined : ""}
        >
          {contenidoCuenta}
          <div className={styles.cuentaSeparador} />
          <Link className={styles.cuentaEnlace} to="/mi-cuenta/pedidos" role="menuitem" onClick={cerrarCuenta}>
            Mis pedidos
          </Link>
          <Link className={styles.cuentaEnlace} to="/mi-cuenta" role="menuitem" onClick={cerrarCuenta}>
            Mis listas de compra
          </Link>
          <button className={styles.cuentaEnlace} type="button" role="menuitem" onClick={cerrarCuenta}>
            Comuna de entrega
          </button>
        </div>,
        document.body,
      )}

      {/* Franja de carga anclada al borde inferior del nav. */}
      <BarraProgreso activa={cargaActiva} />
    </header>
  );
}

export default Header;
