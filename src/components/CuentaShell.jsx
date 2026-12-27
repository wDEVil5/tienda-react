import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCuenta } from "../context/CuentaContext.jsx";
import styles from "./CuentaShell.module.css";
import Icono from "./Icono.jsx";

// Layout compartido de la cuenta del cliente: cabecera (volver + chip de usuario
// con menú) y navegación lateral. Cada página aporta su propio contenido como
// children, así el header y el nav dejan de estar copiados en cada pantalla.
const NAV = [
  { etiqueta: "Resumen", a: "/mi-cuenta", icono: "panel" },
  { etiqueta: "Mis pedidos", a: "/mi-cuenta/pedidos", icono: "caja" },
  { etiqueta: "Favoritos", a: "/mi-cuenta/favoritos", icono: "corazon" },
  { etiqueta: "Direcciones", a: "/mi-cuenta/direcciones", icono: "ubicacion" },
  { etiqueta: "Datos y seguridad", a: "/mi-cuenta/datos", icono: "escudo" },
];

export default function CuentaShell({ seccion, children }) {
  const { cliente, cerrarSesion } = useCuenta();
  const navegar = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const usuarioRef = useRef(null);
  const inicial = cliente?.nombre?.trim().charAt(0).toUpperCase() || "C";

  // Cerrar el menú al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!menuAbierto) return undefined;
    const alClic = (evento) => {
      if (!usuarioRef.current?.contains(evento.target)) setMenuAbierto(false);
    };
    const alTecla = (evento) => {
      if (evento.key === "Escape") setMenuAbierto(false);
    };
    document.addEventListener("mousedown", alClic);
    document.addEventListener("keydown", alTecla);
    return () => {
      document.removeEventListener("mousedown", alClic);
      document.removeEventListener("keydown", alTecla);
    };
  }, [menuAbierto]);

  const salir = async () => {
    setCerrando(true);
    try {
      await cerrarSesion();
      navegar("/", { replace: true });
    } catch {
      setCerrando(false);
    }
  };

  const primerNombre = cliente?.nombre?.trim().split(/\s+/)[0];

  return (
    <div className={styles.pagina}>
      <header className={styles.barra}>
        <div className={styles.barraInterior}>
          <Link to="/" className={styles.marca}>Sumarket</Link>

          <div className={styles.barraDerecha}>
            <Link to="/" className={styles.volver}>
              <Icono nombre="flechaIzq" /> Volver a la tienda
            </Link>

            <div className={styles.usuario} ref={usuarioRef}>
              <button
                type="button"
                className={styles.chip}
                onClick={() => setMenuAbierto((valor) => !valor)}
                aria-haspopup="menu"
                aria-expanded={menuAbierto}
              >
                <span className={styles.avatarChip} aria-hidden="true">{inicial}</span>
                <span className={styles.chipNombre}>{cliente?.nombre ?? "Mi cuenta"}</span>
                <Icono nombre="chevronAbajo" className={styles.chipFlecha} />
              </button>

              {menuAbierto && (
                <div className={styles.menu} role="menu">
                  <Link to="/mi-cuenta" role="menuitem" onClick={() => setMenuAbierto(false)}>
                    Mi cuenta
                  </Link>
                  <Link to="/mi-cuenta/datos" role="menuitem" onClick={() => setMenuAbierto(false)}>
                    Datos y seguridad
                  </Link>
                  <button type="button" role="menuitem" className={styles.menuSalir} onClick={salir} disabled={cerrando}>
                    {cerrando ? "Saliendo…" : "Salir"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Banda de bienvenida: misma familia visual que el hero (gris + círculo). */}
      <section className={styles.banda} aria-label="Tu cuenta">
        <div className={styles.bandaInterior}>
          <span className={styles.avatar} aria-hidden="true">{inicial}</span>
          <div className={styles.saludo}>
            <p className={styles.eyebrow}>Mi cuenta</p>
            <p className={styles.nombre}>Hola, {primerNombre || "bienvenido"}</p>
            {cliente?.email && <p className={styles.correo}>{cliente.email}</p>}
          </div>
        </div>
      </section>

      <nav className={styles.pestanas} aria-label="Secciones de mi cuenta">
        <div className={styles.pestanasInterior}>
          {NAV.map((item) =>
            item.etiqueta === seccion ? (
              <span key={item.a} className={styles.pestanaActiva} aria-current="page">
                <Icono nombre={item.icono} />
                {item.etiqueta}
              </span>
            ) : (
              <Link key={item.a} to={item.a} className={styles.pestana}>
                <Icono nombre={item.icono} />
                {item.etiqueta}
              </Link>
            ),
          )}
        </div>
      </nav>

      <div className={styles.cuerpo}>{children}</div>
    </div>
  );
}
