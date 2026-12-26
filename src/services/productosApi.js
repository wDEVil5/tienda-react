import {
  normalizarProductoApi,
  normalizarProductoFakeStore,
} from "../data/producto.js";

const URL_FAKE_STORE = "https://fakestoreapi.com/products";

/**
 * Obtiene una página de catálogo sin exponer a la UI cuál es la fuente de datos.
 *
 * VITE_API_URL apunta a la API propia (local en desarrollo, la desplegada en
 * producción). Fake Store queda como respaldo automático: si la API no responde
 * —p. ej. el backend gratis dormido— el catálogo sigue mostrando algo.
 */
export async function obtenerCatalogo({
  fetchImpl = fetch,
  // Vite reemplaza esta variable al compilar (en producción, con la API
  // desplegada). Si queda vacía o la API falla, el catálogo cae a Fake Store.
  apiUrl = import.meta.env.VITE_API_URL,
  orden = "relevancia",
  busqueda = "",
  categoria,
  subcategoria,
  subcategoriaHija,
  marca = [],
  atributos = [],
  soloOfertas = false,
  soloDisponibles = false,
  precioMin,
  precioMax,
  page = 1,
  limit = 10,
} = {}) {
  if (apiUrl) {
    try {
      const parametros = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        orden,
      });
      const termino = busqueda.trim();

      if (termino) {
        parametros.set("q", termino);
      }

      if (categoria) {
        parametros.set("categoria", categoria);
      }

      if (subcategoria) {
        parametros.set("subcategoria", subcategoria);
      }

      if (subcategoriaHija) {
        parametros.set("subcategoriaHija", subcategoriaHija);
      }

      if (Array.isArray(marca) && marca.length > 0) {
        parametros.set("marca", marca.join(","));
      }

      if (Array.isArray(atributos) && atributos.length > 0) {
        parametros.set("atributos", atributos.map(({ atributo, opcion }) => `${atributo}:${opcion}`).join(","));
      }

      if (soloOfertas) {
        parametros.set("ofertas", "true");
      }

      if (soloDisponibles) {
        parametros.set("disponibles", "true");
      }

      if (Number.isFinite(precioMin) && precioMin >= 0) {
        parametros.set("precioMin", String(precioMin));
      }

      if (Number.isFinite(precioMax) && precioMax >= 0) {
        parametros.set("precioMax", String(precioMax));
      }

      const respuestaApi = await fetchImpl(
        `${apiUrl.replace(/\/$/, "")}/productos?${parametros}`,
      );

      if (!respuestaApi.ok) {
        throw new Error("La API propia no respondió correctamente.");
      }

      const cuerpo = await respuestaApi.json();

      if (!Array.isArray(cuerpo.data)) {
        throw new Error("La API propia devolvió un catálogo inválido.");
      }

      return {
        productos: cuerpo.data.map(normalizarProductoApi),
        meta: cuerpo.meta,
        fuente: "api",
      };
    } catch {
      // El respaldo permite seguir desarrollando el frontend si la API local
      // está detenida. No se muestra este detalle al cliente final.
    }
  }

  const respuestaFakeStore = await fetchImpl(URL_FAKE_STORE);

  if (!respuestaFakeStore.ok) {
    throw new Error("No se pudo cargar el catálogo.");
  }

  const productos = await respuestaFakeStore.json();

  if (!Array.isArray(productos)) {
    throw new Error("Fake Store devolvió un catálogo inválido.");
  }

  const terminoNormalizado = normalizarTexto(busqueda);
  const categoriaNormalizada = normalizarTexto(categoria);
  const limiteSeguro = Math.max(1, Number(limit) || 10);
  const paginaSegura = Math.max(1, Number(page) || 1);
  const productosNormalizados = productos.map(normalizarProductoFakeStore);
  const productosFiltrados = productosNormalizados.filter((producto) => {
    if (terminoNormalizado) {
      const campos = [producto.nombre, producto.categoria, producto.marca?.nombre]
        .filter(Boolean)
        .map(normalizarTexto);
      if (!campos.some((campo) => campo.includes(terminoNormalizado))) return false;
    }
    if (categoriaNormalizada && normalizarTexto(producto.categoriaSlug) !== categoriaNormalizada) {
      return false;
    }
    if (soloOfertas && typeof producto.precioAnterior !== "number") return false;
    if (soloDisponibles && producto.stock <= 0) return false;
    if (Number.isFinite(precioMin) && producto.precio < precioMin) return false;
    if (Number.isFinite(precioMax) && producto.precio > precioMax) return false;
    return true;
  });
  const inicio = (paginaSegura - 1) * limiteSeguro;

  return {
    productos: productosFiltrados.slice(inicio, inicio + limiteSeguro),
    // Fake Store no pagina en el servidor; aplicamos búsqueda, filtros básicos
    // y paginación local para que el respaldo respete el mismo contrato visual.
    meta: {
      page: paginaSegura,
      limit: limiteSeguro,
      total: productosFiltrados.length,
      totalPages: Math.max(1, Math.ceil(productosFiltrados.length / limiteSeguro)),
    },
    fuente: "fallback",
  };
}

function normalizarTexto(valor = "") {
  return String(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es");
}

/**
 * Obtiene una ficha por su slug. La ficha no depende de que el producto esté
 * en la página actual del catálogo, por ejemplo tras abrir un enlace directo.
 */
export async function obtenerProductoDetalle({
  slug,
  fetchImpl = fetch,
  apiUrl = import.meta.env.VITE_API_URL,
} = {}) {
  if (apiUrl) {
    try {
      const respuestaApi = await fetchImpl(
        `${apiUrl.replace(/\/$/, "")}/productos/${encodeURIComponent(slug)}`,
      );

      if (!respuestaApi.ok) {
        throw new Error("La API propia no respondió correctamente.");
      }

      const cuerpo = await respuestaApi.json();

      if (!cuerpo.data) {
        throw new Error("La API propia devolvió una ficha inválida.");
      }

      return normalizarProductoApi(cuerpo.data);
    } catch {
      // La demo pública no tiene endpoint de detalle propio todavía.
    }
  }

  const respuestaFakeStore = await fetchImpl(URL_FAKE_STORE);

  if (!respuestaFakeStore.ok) {
    throw new Error("No se pudo cargar el producto.");
  }

  const productos = await respuestaFakeStore.json();

  if (!Array.isArray(productos)) {
    throw new Error("Fake Store devolvió un catálogo inválido.");
  }

  return (
    productos
      .map(normalizarProductoFakeStore)
      .find((producto) => producto.slug === slug || String(producto.id) === slug) ?? null
  );
}

// Caché en memoria del detalle prefetcheado. Permite "retener" la navegación
// (pedir la ficha ANTES de mostrarla) y luego renderizarla al instante, sin un
// segundo fetch ni parpadeo de esqueleto. `has` distingue "no cacheado"
// (undefined) de "cacheado como no encontrado" (null).
const cacheDetalle = new Map();

export function guardarDetalleProducto(slug, producto) {
  if (slug) cacheDetalle.set(slug, producto);
}

export function leerDetalleProducto(slug) {
  return slug && cacheDetalle.has(slug) ? cacheDetalle.get(slug) : undefined;
}

/**
 * Productos similares para la ficha ("Descubre productos similares"): misma
 * subcategoría/categoría, ya normalizados. Sin API o ante un fallo devuelve []
 * (la ficha simplemente no muestra la sección).
 */
export async function obtenerProductosSimilares({
  slug,
  limit,
  fetchImpl = fetch,
  apiUrl = import.meta.env.VITE_API_URL,
} = {}) {
  if (!apiUrl || !slug) return [];

  try {
    const parametros = limit ? `?limit=${limit}` : "";
    const respuesta = await fetchImpl(
      `${apiUrl.replace(/\/$/, "")}/productos/${encodeURIComponent(slug)}/similares${parametros}`,
    );
    if (!respuesta.ok) return [];
    const cuerpo = await respuesta.json();
    return Array.isArray(cuerpo.data) ? cuerpo.data.map(normalizarProductoApi) : [];
  } catch {
    return [];
  }
}

/**
 * Recupera categorías completas para no depender de la página visible del
 * catálogo. Sin API propia devuelve null y la UI usa su derivación temporal.
 */
// Facetas del sidebar del catálogo (marcas disponibles + rango de precio) para el
// contexto actual. Si no hay API propia o falla, devuelve null y el sidebar se
// oculta (Fake Store no tiene facetas reales).
export async function obtenerFacetas({
  categoria,
  subcategoria,
  subcategoriaHija,
  busqueda = "",
  soloOfertas = false,
  soloDisponibles = false,
  fetchImpl = fetch,
  apiUrl = import.meta.env.VITE_API_URL,
} = {}) {
  if (!apiUrl) return null;

  const parametros = new URLSearchParams();
  if (categoria) parametros.set("categoria", categoria);
  if (subcategoria) parametros.set("subcategoria", subcategoria);
  if (subcategoriaHija) parametros.set("subcategoriaHija", subcategoriaHija);
  if (busqueda.trim()) parametros.set("q", busqueda.trim());
  if (soloOfertas) parametros.set("ofertas", "true");
  if (soloDisponibles) parametros.set("disponibles", "true");

  try {
    const respuesta = await fetchImpl(
      `${apiUrl.replace(/\/$/, "")}/productos/facetas?${parametros}`,
    );
    if (!respuesta.ok) return null;
    const datos = await respuesta.json();
    return datos?.data ?? null;
  } catch {
    return null;
  }
}

// Ranking "Lo más vendido" del Home. Solo con API propia (Fake Store no tiene
// ventas): ante cualquier fallo devolvemos null y el Home oculta la fila.
export async function obtenerMasVendidos({
  limit = 12,
  fetchImpl = fetch,
  apiUrl = import.meta.env.VITE_API_URL,
} = {}) {
  if (!apiUrl) return null;

  try {
    const respuesta = await fetchImpl(
      `${apiUrl.replace(/\/$/, "")}/productos/mas-vendidos?limit=${limit}`,
    );
    if (!respuesta.ok) return null;
    const cuerpo = await respuesta.json();
    return Array.isArray(cuerpo.data) ? cuerpo.data.map(normalizarProductoApi) : null;
  } catch {
    return null;
  }
}

// "Recién agregados" del Home: lo último que entró al catálogo (solo API propia).
export async function obtenerRecientes({
  limit = 12,
  fetchImpl = fetch,
  apiUrl = import.meta.env.VITE_API_URL,
} = {}) {
  if (!apiUrl) return null;

  try {
    const respuesta = await fetchImpl(
      `${apiUrl.replace(/\/$/, "")}/productos?orden=recientes&limit=${limit}`,
    );
    if (!respuesta.ok) return null;
    const cuerpo = await respuesta.json();
    return Array.isArray(cuerpo.data) ? cuerpo.data.map(normalizarProductoApi) : null;
  } catch {
    return null;
  }
}

export async function obtenerCategorias({
  fetchImpl = fetch,
  apiUrl = import.meta.env.VITE_API_URL,
} = {}) {
  if (!apiUrl) return null;

  try {
    const respuestaApi = await fetchImpl(
      `${apiUrl.replace(/\/$/, "")}/categorias`,
    );

    if (!respuestaApi.ok) {
      throw new Error("La API propia no respondió correctamente.");
    }

    const cuerpo = await respuestaApi.json();
    return Array.isArray(cuerpo.data) ? cuerpo.data : null;
  } catch {
    return null;
  }
}
