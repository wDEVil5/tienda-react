import { Link } from "react-router-dom";
import CabeceraPagina from "../components/CabeceraPagina.jsx";

// Ruta comodín: antes una URL desconocida dejaba el contenido en blanco.
export default function NoEncontrada() {
  return (
    <CabeceraPagina
      titulo="Página no encontrada"
      intro="La dirección que buscas no existe o cambió de lugar."
      icono="brujula"
    >
      <Link to="/">Volver al inicio</Link>
      <Link to="/catalogo">Ver el catálogo</Link>
    </CabeceraPagina>
  );
}
