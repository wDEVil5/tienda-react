import { useNavigate } from "react-router-dom";
import Icono from "../Icono.jsx";
import styles from "./AdminShell.module.css";

// Secciones agrupadas: cada una con su ruta e ícono del set propio.
const GRUPOS = [
  {
    titulo: "Operación",
    secciones: [
      { nombre: "Resumen", ruta: "/admin/resumen", icono: "panel" },
      { nombre: "Pedidos", ruta: "/admin/pedidos", icono: "bolsa" },
      { nombre: "Productos", ruta: "/admin/productos", icono: "caja" },
      { nombre: "Inventario", ruta: "/admin/inventario", icono: "capas" },
      { nombre: "Clientes", ruta: "/admin/clientes", icono: "usuarios" },
      { nombre: "Reseñas", ruta: "/admin/resenas", icono: "estrella" },
    ],
  },
  {
    titulo: "Tienda",
    secciones: [
      { nombre: "Identidad", ruta: "/admin/identidad", icono: "paleta" },
      { nombre: "Envíos", ruta: "/admin/envios", icono: "camion" },
      { nombre: "Contenido", ruta: "/admin/contenido", icono: "documento" },
      { nombre: "Banners", ruta: "/admin/banners", icono: "imagen" },
      { nombre: "Marcas", ruta: "/admin/marcas", icono: "etiqueta" },
      { nombre: "Categorías", ruta: "/admin/categorias", icono: "carpeta" },
    ],
  },
];

// "Equipo" (gestión de operadores) es solo para ADMIN; el resto lo ve todo el staff.
const GRUPO_EQUIPO = {
  titulo: "Administración",
  secciones: [{ nombre: "Equipo", ruta: "/admin/equipo", icono: "escudo" }],
};

export default function AdminShell({ usuario, seccion = "Productos", children }) {
  const navegar = useNavigate();
  const grupos = usuario.rol === "ADMIN" ? [...GRUPOS, GRUPO_EQUIPO] : GRUPOS;
  const enCuenta = seccion === "Cuenta";

  return (
    <div className={styles.pantalla}>
      <aside className={styles.sidebar} aria-label="Navegación administrativa">
        <a className={styles.marca} href={`${import.meta.env.BASE_URL}admin/resumen`}>
          <span className={styles.marcaNombre}>Sumarket</span>
          <span className={styles.marcaEtiqueta}>Admin</span>
        </a>

        <nav className={styles.navegacion}>
          {grupos.map((grupo) => (
            <div key={grupo.titulo} className={styles.grupo}>
              <p className={styles.grupoTitulo}>{grupo.titulo}</p>
              {grupo.secciones.map(({ nombre, ruta, icono }) => {
                const activa = nombre === seccion;
                return (
                  <button
                    key={nombre}
                    className={activa ? styles.enlaceActivo : styles.enlace}
                    type="button"
                    title={nombre}
                    aria-current={activa ? "page" : undefined}
                    onClick={activa ? undefined : () => navegar(ruta)}
                  >
                    <Icono nombre={icono} className={styles.navIcono} />
                    <span className={styles.enlaceTexto}>{nombre}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.pie}>
          <a
            className={styles.tienda}
            href={import.meta.env.BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Ver la tienda"
          >
            <Icono nombre="tienda" className={styles.navIcono} />
            <span className={styles.tiendaTexto}>Ver la tienda</span>
          </a>

          <button
            type="button"
            className={enCuenta ? styles.perfilActivo : styles.perfil}
            aria-current={enCuenta ? "page" : undefined}
            title="Mi cuenta"
            onClick={enCuenta ? undefined : () => navegar("/admin/cuenta")}
          >
            <span className={styles.perfilAvatar} aria-hidden="true">
              {usuario.nombre?.charAt(0).toUpperCase() ?? "?"}
            </span>
            <span className={styles.perfilInfo}>
              <span className={styles.perfilNombre}>{usuario.nombre}</span>
              <span className={styles.perfilRol}>{usuario.rol.toLowerCase()}</span>
            </span>
          </button>
        </div>
      </aside>

      <section className={styles.contenido}>{children}</section>
    </div>
  );
}
