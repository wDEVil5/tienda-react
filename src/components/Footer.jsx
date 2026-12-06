import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { suscribirNewsletter, ErrorNewsletterApi } from "../services/newsletterApi.js";
import { useIdentidad } from "../context/IdentidadContext.jsx";
import { calcularEstadoApertura } from "../services/identidadApi.js";
import { useCuenta } from "../context/CuentaContext.jsx";
import styles from "./Footer.module.css";

const LIMITE_CATEGORIAS_FOOTER = 3;
const NOMBRES_CATEGORIA = {
  "women's clothing": "Moda mujer",
  "men's clothing": "Moda hombre",
  jewelery: "Joyería",
  jewelry: "Joyería",
  electronics: "Electrónica",
};

// Columna del footer. En escritorio se ve como columna (CSS muestra los enlaces
// siempre); en móvil es un acordeón: el botón alterna el estado y CSS muestra
// u oculta los enlaces. Se usa estado en vez de <details> porque Chrome oculta
// el contenido cerrado con content-visibility (no se puede forzar por CSS).
function AcordeonCol({ titulo, children }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className={styles.col}>
      <button
        type="button"
        className={styles.colTitulo}
        aria-expanded={abierto}
        onClick={() => setAbierto((a) => !a)}
      >
        {titulo}
      </button>
      <div
        className={`${styles.colLinks} ${abierto ? styles.colAbierto : ""}`}
      >
        {children}
      </div>
    </div>
  );
}

function Footer({ productos, onAbrirAcceso }) {
  // La lista se deriva del catálogo disponible; cada categoría enlaza a su página
  // (/categoria/:slug). El slug sale del propio producto.
  const categorias = [...new Set(productos.map((producto) => producto.categoria))]
    .slice(0, LIMITE_CATEGORIAS_FOOTER)
    .map((nombre) => ({
      nombre,
      slug: productos.find((p) => p.categoria === nombre)?.categoriaSlug ?? nombre,
    }));

  // Datos de marca desde la identidad de la tienda (editable en /admin/identidad).
  const identidad = useIdentidad();
  const { estaAutenticado, cargandoSesion } = useCuenta();

  // "Abierto/Cerrado ahora" real, calculado del horario estructurado.
  const estadoApertura = calcularEstadoApertura(identidad.horario);

  // Redes DE LA TIENDA: solo las que el dueño cargó en la identidad. Los links
  // personales del desarrollador van aparte, en la atribución del copyright.
  const redesTienda = [
    identidad.instagram && { url: identidad.instagram, icono: "fa-instagram", nombre: "Instagram" },
    identidad.facebook && { url: identidad.facebook, icono: "fa-facebook", nombre: "Facebook" },
    identidad.tiktok && { url: identidad.tiktok, icono: "fa-tiktok", nombre: "TikTok" },
  ].filter(Boolean);

  // Efecto "cortina": el footer va fijo al fondo, detrás del contenido. Para que
  // el contenido reserve exactamente el hueco que revela al scrollear, medimos el
  // alto REAL del footer (responsive) y lo publicamos como --footer-h en :root; el
  // lienzo del contenido lo consume con margin-bottom. Al desmontar (checkout y
  // pantallas privadas no montan footer) se resetea a 0 para no dejar hueco vacío.
  const footerRef = useRef(null);
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return undefined;
    const publicar = () => {
      document.documentElement.style.setProperty("--footer-h", `${el.offsetHeight}px`);
    };
    publicar();
    const observador = new ResizeObserver(publicar);
    observador.observe(el);
    return () => {
      observador.disconnect();
      document.documentElement.style.setProperty("--footer-h", "0px");
    };
  }, []);

  // Parallax de la cortina: el footer "sube" un poco más lento que el contenido al
  // revelarse, dando profundidad. Publicamos --footer-rev (0 tapado → 1 revelado)
  // según cuánto falta para el fondo; el CSS lo traduce en un translateY que va de un
  // pequeño desfase a 0. rAF para no recalcular en cada evento; pasivo para no
  // bloquear el scroll; se desactiva con prefers-reduced-motion.
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let cuadro = 0;
    const actualizar = () => {
      cuadro = 0;
      const alto = el.offsetHeight || 1;
      const distanciaAlFondo =
        document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      const revelado = Math.min(Math.max(alto - distanciaAlFondo, 0), alto);
      el.style.setProperty("--footer-rev", String(revelado / alto));
    };
    const alScroll = () => {
      if (!cuadro) cuadro = window.requestAnimationFrame(actualizar);
    };
    actualizar();
    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", alScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", alScroll);
      window.removeEventListener("resize", alScroll);
      if (cuadro) window.cancelAnimationFrame(cuadro);
    };
  }, []);

  const [emailNL, setEmailNL] = useState("");
  const [cargandoNL, setCargandoNL] = useState(false);
  const [exitoNL, setExitoNL] = useState(false);
  const [errorNL, setErrorNL] = useState(null);

  const onSubmitNL = async (e) => {
    e.preventDefault();
    if (!emailNL.trim()) return;
    setCargandoNL(true);
    setErrorNL(null);
    try {
      await suscribirNewsletter(emailNL);
      setExitoNL(true);
      setEmailNL("");
    } catch (err) {
      setErrorNL(
        err instanceof ErrorNewsletterApi
          ? err.message
          : "Error al suscribirte. Intenta de nuevo."
      );
    } finally {
      setCargandoNL(false);
    }
  };

  return (
    <footer id="footer" ref={footerRef} className={styles.footer}>
      <div className={styles.contenedor}>
        <div className={styles.newsletterBanda}>
          <div className={styles.newsletter}>
            <div className={styles.nlTexto}>
              <p className={styles.nlEyebrow}>Ofertas por correo</p>
              <h2 className={styles.nlTitulo}>Recibe ofertas y novedades.</h2>
              <p className={styles.nlSub}>Promociones de la tienda, directo a tu correo.</p>
            </div>
            <div className={styles.nlFormWrap}>
              {exitoNL ? (
                <div className={styles.nlExito}>
                  <strong>¡Gracias por suscribirte!</strong>
                  <p>Pronto recibirás nuestras ofertas.</p>
                </div>
              ) : (
                <form className={styles.nlForm} onSubmit={onSubmitNL}>
                  <label className={styles.nlCampo}>
                    <span className={styles.soloLectores}>Correo electrónico</span>
                    <input
                      type="email"
                      placeholder="tu@correo.cl"
                      aria-label="Tu correo electrónico"
                      required
                      value={emailNL}
                      onChange={(e) => setEmailNL(e.target.value)}
                      disabled={cargandoNL}
                    />
                  </label>
                  <button type="submit" disabled={cargandoNL}>
                    {cargandoNL ? "Enviando…" : "Suscribirme"}
                  </button>
                </form>
              )}
              {errorNL && <p className={styles.nlError} role="alert">{errorNL}</p>}
              {!exitoNL && <p className={styles.nlNota}>Al suscribirte aceptas la <Link to="/privacidad">política de privacidad</Link>.</p>}
            </div>
          </div>
        </div>

        {/* Marca y tres grupos con destinos funcionales. */}
        <div className={`${styles.banda} ${styles.columnas}`}>
          <div className={styles.colMarca}>
            <Link to="/" className={styles.marca}>Sumarket</Link>
            {identidad.direccion && <p className={styles.dato}>{identidad.direccion}</p>}
            {identidad.horarioTexto && <p className={styles.dato}>{identidad.horarioTexto}</p>}
            {identidad.telefono && <p className={styles.dato}>
              <a className={styles.datoEnlace} href={`tel:${identidad.telefono.replace(/\s+/g, "")}`}>
                {identidad.telefono}
              </a>
            </p>}
            {identidad.email && <p className={styles.dato}>
              <a className={styles.datoEnlace} href={`mailto:${identidad.email}`}>
                {identidad.email}
              </a>
            </p>}
            {estadoApertura && (
              <p
                className={`${styles.abierto} ${estadoApertura.abierta ? "" : styles.cerrado}`}
                title={identidad.horarioTexto}
              >
                <span className={styles.punto} aria-hidden="true"></span>
                {estadoApertura.abierta ? "Abierto ahora" : "Cerrado ahora"}
              </p>
            )}
          </div>

          <AcordeonCol titulo="Explorar">
            <Link to="/catalogo" className={styles.enlace}>
              Catálogo completo
            </Link>
            <Link to="/ofertas" className={styles.enlace}>
              Ofertas
            </Link>
            {categorias.map((categoria) => (
              <Link
                key={categoria.nombre}
                to={`/categoria/${categoria.slug}`}
                className={styles.enlace}
              >
                {NOMBRES_CATEGORIA[categoria.nombre.toLowerCase()] ?? categoria.nombre}
              </Link>
            ))}
          </AcordeonCol>

          <AcordeonCol titulo="Mi cuenta">
            {estaAutenticado ? (
              <Link to="/mi-cuenta" className={styles.enlace}>Mi cuenta</Link>
            ) : (
              <>
                <button
                  className={styles.enlace}
                  type="button"
                  disabled={cargandoSesion}
                  onClick={() => onAbrirAcceso?.("login")}
                >
                  {cargandoSesion ? "Comprobando cuenta…" : "Entrar"}
                </button>
                <button
                  className={styles.enlace}
                  type="button"
                  disabled={cargandoSesion}
                  onClick={() => onAbrirAcceso?.("registro")}
                >
                  Crear cuenta
                </button>
              </>
            )}
            {estaAutenticado && <Link to="/mi-cuenta/pedidos" className={styles.enlace}>Mis pedidos</Link>}
            {estaAutenticado && <Link to="/mi-cuenta/datos" className={styles.enlace}>Mis datos</Link>}
          </AcordeonCol>

          <AcordeonCol titulo="Información">
            <Link to="/como-comprar" className={styles.enlace}>Cómo comprar</Link>
            <Link to="/faq" className={styles.enlace}>Preguntas frecuentes</Link>
            <Link to="/nosotros" className={styles.enlace}>Sobre Sumarket</Link>
          </AcordeonCol>
        </div>

        {/* Métodos anunciados, redes configuradas y enlaces legales. */}
        <div className={`${styles.banda} ${styles.utilidades}`}>
          <p className={styles.pagos}>Pago seguro con <strong>Mercado Pago</strong></p>

          <div className={styles.derecha}>
            {/* Redes de la tienda: solo las cargadas en la identidad. */}
            {redesTienda.length > 0 && (
              <div className={styles.redes}>
                {redesTienda.map((red) => (
                  <a
                    key={red.icono}
                    href={red.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={red.nombre}
                    title={red.nombre}
                  >
                    <i className={`fa-brands ${red.icono}`} aria-hidden="true"></i>
                  </a>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Banda 4: legal. */}
        <div className={styles.legal}>
          <p className={styles.copyright}>© {new Date().getFullYear()} {identidad.nombre || "Sumarket"}</p>
          <nav className={styles.legalLinks} aria-label="Legal">
            <Link to="/terminos" className={styles.enlace}>
              Términos de servicio
            </Link>
            <Link to="/privacidad" className={styles.enlace}>
              Política de privacidad
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
