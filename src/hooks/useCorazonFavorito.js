import { useCuenta } from "../context/CuentaContext.jsx";
import { useFavoritos } from "../context/FavoritosContext.jsx";
import { useAccesoModal } from "../context/AccesoModalContext.jsx";

// Lógica del corazón de favoritos, compartida por las tarjetas de producto.
// Un invitado no tiene lista de deseos: abrimos el modal de acceso en la misma
// página y, al iniciar sesión, retomamos el favorito. Con sesión, el toggle es
// optimista; si la API falla, el contexto revierte solo.
export function useCorazonFavorito(producto) {
  const { estaAutenticado } = useCuenta();
  const { esFavorito, alternarFavorito } = useFavoritos();
  const { abrirAcceso } = useAccesoModal();

  const alternarCorazon = async () => {
    if (!estaAutenticado) {
      abrirAcceso({
        mensaje: "Inicia sesión para guardar productos en tus favoritos.",
        onExito: () => alternarFavorito(producto.id).catch(() => {}),
      });
      return;
    }
    try {
      await alternarFavorito(producto.id);
    } catch {
      // El corazón ya volvió a su estado previo; no molestamos con un error.
    }
  };

  return { favorito: esFavorito(producto.id), alternarCorazon };
}
