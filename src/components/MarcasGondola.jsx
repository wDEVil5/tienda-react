import { useEffect, useState } from "react";
import styles from "./MarcasGondola.module.css";
import { crearUrlLogoBrandfetch, obtenerMarcas } from "../services/marcasApi.js";

// Una sola fila infinita. Una vuelta debe ser más ancha que la pista visible: con
// pocas marcas repetimos el grupo dentro de la vuelta, y luego duplicamos la
// vuelta para que el loop vuelva al inicio sin salto ni espacios vacíos.
function Pista({ marcas }) {
  const repeticionesPorVuelta = Math.max(1, Math.ceil(8 / marcas.length));
  const vuelta = Array.from({ length: repeticionesPorVuelta }, () => marcas).flat();
  return (
    <div className={styles.track}>
      {[...vuelta, ...vuelta].map((marca, i) => (
        <div key={`${marca.id}-${i}`} className={styles.tile}>
          {marca.logoUrl || marca.brandfetchDomain ? (
            <LogoMarca marca={marca} />
          ) : (
            <span className={styles.nombreFallback}>{marca.nombre}</span>
          )}
        </div>
      ))}
    </div>
  );
}

function LogoMarca({ marca }) {
  const [fallo, setFallo] = useState(false);
  const origen = marca.logoUrl ?? crearUrlLogoBrandfetch(marca.brandfetchDomain);

  if (!origen || fallo) {
    return <span className={styles.nombreFallback}>{marca.nombre}</span>;
  }

  return (
    <img
      className={styles.logo}
      src={origen}
      alt=""
      onError={() => setFallo(true)}
    />
  );
}

function MarcasGondola() {
  const [marcas, setMarcas] = useState(null);

  useEffect(() => {
    let vigente = true;
    obtenerMarcas().then((respuesta) => {
      if (vigente) setMarcas(respuesta);
    });
    return () => {
      vigente = false;
    };
  }, []);

  // No mostramos los placeholders antiguos: hasta que existan marcas públicas
  // reales, esta franja editorial no aporta información al visitante.
  if (!marcas?.length) return null;

  // Decorativo: el lector de pantalla no necesita leer los logos repetidos.
  return (
    <section id="nuestra-tienda" className={styles.marcas} aria-hidden="true">
      <Pista marcas={marcas} />
    </section>
  );
}

export default MarcasGondola;
