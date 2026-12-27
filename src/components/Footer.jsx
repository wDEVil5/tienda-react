import { useState } from "react";
import { Link } from "react-router-dom";
import { suscribirNewsletter, ErrorNewsletterApi } from "../services/newsletterApi.js";
import { useIdentidad } from "../context/IdentidadContext.jsx";
import { useCuenta } from "../context/CuentaContext.jsx";
import styles from "./Footer.module.css";
import Icono from "./Icono.jsx";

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

  // Redes DE LA TIENDA. Se muestran siempre; si la identidad tiene la URL
  // (instagram, facebook, tiktok) es un enlace real, si no, un ícono sin acción hasta
  // que el dueño la cargue. Los links personales del desarrollador van aparte, en la
  // atribución del copyright.
  const redesTienda = [
    { icono: "fa-facebook", nombre: "Facebook", url: identidad.facebook },
    { icono: "fa-x-twitter", nombre: "X", url: identidad.twitter },
    { icono: "fa-instagram", nombre: "Instagram", url: identidad.instagram },
    identidad.tiktok && { icono: "fa-tiktok", nombre: "TikTok", url: identidad.tiktok },
  ].filter(Boolean);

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
    <footer id="footer" className={styles.footer}>
      <div className={styles.contenedor}>
        {/* Izquierda: marca, boletín y redes. Derecha: cuatro columnas de enlaces. */}
        <div className={styles.columnas}>
          <div className={styles.colMarca}>
            <Link to="/" className={styles.marca}>Sumarket</Link>

            <h2 className={styles.nlTitulo}>Únete al boletín</h2>
            {exitoNL ? (
              <div className={styles.nlExito} role="status">
                <strong>¡Gracias por suscribirte!</strong>
                <p>Pronto recibirás nuestras ofertas.</p>
              </div>
            ) : (
              <>
                <p className={styles.lema}>Te enviamos ofertas y novedades una vez por semana. Sin spam.</p>
                <form className={styles.nlForm} onSubmit={onSubmitNL}>
                  <label className={styles.nlCampo}>
                    <span className={styles.soloLectores}>Correo electrónico</span>
                    <input
                      type="email"
                      placeholder="Tu correo"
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
              </>
            )}
            {errorNL && <p className={styles.nlError} role="alert">{errorNL}</p>}
            {!exitoNL && (
              <p className={styles.nlNota}>
                Al suscribirte aceptas la <Link to="/privacidad">política de privacidad</Link>.
              </p>
            )}

            <div className={styles.redes}>
              {redesTienda.map((red) =>
                red.url ? (
                  <a
                    key={red.icono}
                    href={red.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={red.nombre}
                    title={red.nombre}
                    className={styles[red.icono]}
                  >
                    <i className={`fa-brands ${red.icono}`} aria-hidden="true"></i>
                  </a>
                ) : (
                  <span
                    key={red.icono}
                    className={`${styles.redInactiva} ${styles[red.icono]}`}
                    title={`${red.nombre} (próximamente)`}
                  >
                    <i className={`fa-brands ${red.icono}`} aria-hidden="true"></i>
                  </span>
                ),
              )}
            </div>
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

          <AcordeonCol titulo="Ayuda">
            <Link to="/como-comprar" className={styles.enlace}>Cómo comprar</Link>
            <Link to="/faq" className={styles.enlace}>Preguntas frecuentes</Link>
            <Link to="/nosotros" className={styles.enlace}>Sobre Sumarket</Link>
          </AcordeonCol>

          <AcordeonCol titulo="Mi cuenta">
            {estaAutenticado ? (
              <>
                <Link to="/mi-cuenta" className={styles.enlace}>Mi cuenta</Link>
                <Link to="/mi-cuenta/pedidos" className={styles.enlace}>Mis pedidos</Link>
                <Link to="/mi-cuenta/favoritos" className={styles.enlace}>Favoritos</Link>
              </>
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
          </AcordeonCol>

          <AcordeonCol titulo="Legal">
            <Link to="/terminos" className={styles.enlace}>Términos de servicio</Link>
            <Link to="/privacidad" className={styles.enlace}>Política de privacidad</Link>
          </AcordeonCol>
        </div>
      </div>

      {/* Barra inferior: medio de pago y copyright. */}
      <div className={styles.barra}>
        <div className={`${styles.contenedor} ${styles.legal}`}>
          <p className={styles.pagos}>
            <Icono nombre="candado" />
            Pago seguro con <strong>Mercado Pago</strong>
          </p>
          <p className={styles.copyright}>© {new Date().getFullYear()} Sumarket. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
