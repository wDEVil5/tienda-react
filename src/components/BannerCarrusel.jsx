import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./BannerCarrusel.module.css";
import { obtenerBanners } from "../services/bannersApi.js";

const AVANCE_MS = 6000;

// Enlace del CTA según destino: ruta interna → Link (SPA), URL externa → <a>.
function Cta({ enlace, className, children }) {
  if (/^https?:\/\//i.test(enlace)) {
    return <a className={className} href={enlace} target="_blank" rel="noreferrer">{children}</a>;
  }
  return <Link className={className} to={enlace}>{children}</Link>;
}

// Estilo "producto" (hero editorial): texto a la izquierda y, a la derecha, la foto
// recortada del producto sobre un círculo con la burbuja de descuento. El título es
// texto real (no va dentro de la imagen). Sin enlace, no hay botón.
function DiapositivaProducto({ banner }) {
  return (
    <div className={`${styles.slide} ${styles.slideProducto}`}>
      <div className={styles.circulo} aria-hidden="true" />
      <div className={styles.texto}>
        {banner.etiqueta && <p className={styles.etiqueta}>{banner.etiqueta}</p>}
        <h2 className={styles.tituloHero}>{banner.titulo}</h2>
        {banner.enlace && (
          <Cta enlace={banner.enlace} className={styles.boton}>
            {banner.textoBoton || "Ver más"}
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Cta>
        )}
      </div>
      <div className={styles.escena}>
        <img className={styles.producto} src={banner.imagenUrl} alt="" draggable={false} />
        {banner.descuento && (
          <div className={styles.burbuja}>
            <strong>{banner.descuento}%</strong>
            <span>Descuento</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Envuelve la imagen según el enlace del banner: ruta interna → Link (SPA), URL
// externa → <a> en pestaña nueva, sin enlace → contenedor plano no clicable.
function Diapositiva({ banner }) {
  if (banner.estilo === "producto") return <DiapositivaProducto banner={banner} />;

  const imagen = (
    <img className={styles.imagen} src={banner.imagenUrl} alt={banner.titulo} draggable={false} />
  );

  if (!banner.enlace) return <div className={styles.slide}>{imagen}</div>;

  const esExterno = /^https?:\/\//i.test(banner.enlace);
  if (esExterno) {
    return (
      <a className={styles.slide} href={banner.enlace} target="_blank" rel="noreferrer">
        {imagen}
      </a>
    );
  }
  return (
    <Link className={styles.slide} to={banner.enlace}>
      {imagen}
    </Link>
  );
}

// Carrusel de banners de portada (estilo supermercado): imagen a lo ancho,
// flechas laterales, puntos y auto-avance con pausa al pasar el mouse. Si no hay
// banners, renderiza `fallback` (el hero) para que la portada no quede vacía.
function BannerCarrusel({ fallback = null }) {
  const [banners, setBanners] = useState(null); // null = cargando
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    let vigente = true;
    obtenerBanners().then((respuesta) => {
      if (vigente) setBanners(respuesta ?? []);
    });
    return () => { vigente = false; };
  }, []);

  const total = banners?.length ?? 0;

  // Auto-avance: solo con 2+ banners y sin pausa. El updater funcional evita
  // depender de `indice`, así el intervalo no se reinicia en cada paso.
  useEffect(() => {
    if (total <= 1 || pausado) return undefined;
    const id = setInterval(() => setIndice((i) => (i + 1) % total), AVANCE_MS);
    return () => clearInterval(id);
  }, [total, pausado]);

  // Mientras carga no mostramos nada (evita un salto de layout); sin banners,
  // cae al hero.
  if (banners === null) return null;
  if (total === 0) return fallback;

  const irA = (i) => setIndice(((i % total) + total) % total);

  return (
    <section
      className={styles.carrusel}
      aria-roledescription="carrusel"
      aria-label="Promociones destacadas"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <div className={styles.marco}>
        <div className={styles.viewport}>
          <div className={styles.pista} style={{ transform: `translateX(-${indice * 100}%)` }}>
            {banners.map((banner) => (
              <Diapositiva key={banner.id} banner={banner} />
            ))}
          </div>
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              className={`${styles.flecha} ${styles.flechaIzq}`}
              onClick={() => irA(indice - 1)}
              aria-label="Banner anterior"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M20 12H4M10 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className={`${styles.flecha} ${styles.flechaDer}`}
              onClick={() => irA(indice + 1)}
              aria-label="Banner siguiente"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className={styles.puntos} role="tablist" aria-label="Elegir banner">
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              role="tab"
              aria-selected={i === indice}
              aria-label={`Ir al banner ${i + 1}`}
              className={`${styles.punto} ${i === indice ? styles.puntoActivo : ""}`}
              onClick={() => irA(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default BannerCarrusel;
