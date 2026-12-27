import { useEffect, useState, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import CabeceraPagina from "../components/CabeceraPagina.jsx";
import { bajaNewsletter, ErrorNewsletterApi } from "../services/newsletterApi.js";
import styles from "./NewsletterBaja.module.css";

function NewsletterBaja() {
  const [parametros] = useSearchParams();
  const token = parametros.get("token");
  
  // El caso "sin token" es estado derivable, no un efecto: se resuelve en el
  // inicializador (sin token → ni cargando ni éxito, con el error listo). El
  // efecto solo corre la baja asíncrona cuando SÍ hay token.
  const [cargando, setCargando] = useState(Boolean(token));
  const [exito, setExito] = useState(false);
  const [error, setError] = useState(token ? null : "No se proporcionó un token válido.");
  const procesado = useRef(false);

  useEffect(() => {
    if (!token || procesado.current) return;
    procesado.current = true;

    bajaNewsletter(token)
      .then(() => {
        setExito(true);
      })
      .catch((err) => {
        setError(
          err instanceof ErrorNewsletterApi
            ? err.message
            : "Error al procesar la baja. Intenta de nuevo más tarde."
        );
      })
      .finally(() => {
        setCargando(false);
      });
  }, [token]);

  if (cargando) {
    return (
      <section className={styles.cargando} aria-live="polite">
        <span className={styles.spinner} aria-hidden="true" />
        <p>Procesando tu solicitud...</p>
      </section>
    );
  }

  return exito ? (
    <CabeceraPagina
      titulo="Te has dado de baja"
      intro="Ya no recibirás nuestros correos de ofertas semanales. Puedes volver a suscribirte cuando quieras desde el pie de página de la tienda."
      icono="checkCirculo"
    >
      <Link to="/">Volver a la tienda</Link>
    </CabeceraPagina>
  ) : (
    <CabeceraPagina titulo="No pudimos procesarlo" intro={error} icono="alerta">
      <Link to="/">Volver a la tienda</Link>
    </CabeceraPagina>
  );
}

export default NewsletterBaja;
