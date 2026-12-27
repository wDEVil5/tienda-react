import { prisma } from '../../lib/prisma.js'
import { calcularDisponible, calcularEstadoStock } from '../../lib/estadoStock.js'
import { colapsarBusqueda } from '../../lib/texto.js'

// Encuentra los slugs de marca/categoría/subcategoría que coinciden con el
// término, comparando en forma COLAPSADA (sin espacios ni guiones). Así "camposur"
// calza "Campo Sur"/"campo-sur". Las tablas de taxonomía son chicas, así que
// resolverlas en Node por búsqueda es barato y evita transformar la columna en SQL.
async function resolverSlugsPorTexto(cliente, query) {
  const colapsado = colapsarBusqueda(query)
  if (!colapsado) return null

  const [marcas, categorias, subcategorias, subcategoriasHijas] = await Promise.all([
    cliente.marca.findMany({ select: { slug: true, nombre: true } }),
    cliente.categoria.findMany({ select: { slug: true, nombre: true } }),
    cliente.subcategoria.findMany({ select: { slug: true, nombre: true } }),
    cliente.subcategoriaHija.findMany({ select: { slug: true, nombre: true } }),
  ])

  const coincide = (item) =>
    colapsarBusqueda(item.nombre).includes(colapsado) ||
    item.slug.replace(/-/g, '').includes(colapsado)
  const slugsDe = (lista) => lista.filter(coincide).map((item) => item.slug)

  return {
    marca: slugsDe(marcas),
    categoria: slugsDe(categorias),
    subcategoria: slugsDe(subcategorias),
    subcategoriaHija: slugsDe(subcategoriasHijas),
  }
}

// Seleccionamos y traducimos solo el contrato público que ya consume React.
// Así los campos internos de PostgreSQL no se filtran por accidente a la API.
function crearPromocionVigenteDonde(ahora) {
  return {
    activa: true,
    empiezaEn: { lte: ahora },
    terminaEn: { gt: ahora },
  }
}

function crearInclusionProductoPublico(ahora) {
  return {
    categoria: {
      select: { id: true, nombre: true, slug: true },
    },
    subcategoria: {
      select: { id: true, nombre: true, slug: true },
    },
    subcategoriaHija: {
      select: { id: true, nombre: true, slug: true },
    },
    marca: {
      select: { id: true, nombre: true, slug: true, logoUrl: true },
    },
    imagenes: {
      select: { url: true, textoAlternativo: true, orden: true },
      orderBy: { orden: 'asc' },
    },
    etiquetas: {
      select: { etiqueta: { select: { id: true, nombre: true, slug: true } } },
    },
    atributos: {
      select: {
        atributo: { select: { id: true, nombre: true, slug: true } },
        opcion: { select: { id: true, nombre: true, slug: true } },
      },
    },
    promociones: {
      where: { promocion: crearPromocionVigenteDonde(ahora) },
      select: {
        promocion: {
          select: {
            id: true,
            slug: true,
            nombre: true,
            porcentajeDescuento: true,
            terminaEn: true,
          },
        },
      },
    },
  }
}

function crearPrecioPorUnidad(producto) {
  const cantidad = Number(producto.contenidoCantidad)
  const unidad = producto.contenidoUnidad?.toLowerCase()

  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    return null
  }

  const referencia = {
    ml: { factor: 1000, unidad: 'L' },
    l: { factor: 1, unidad: 'L' },
    g: { factor: 1000, unidad: 'kg' },
    kg: { factor: 1, unidad: 'kg' },
  }[unidad]

  if (!referencia) {
    return null
  }

  return {
    monto: Math.round((producto.precio * referencia.factor) / cantidad),
    unidad: referencia.unidad,
  }
}

function crearProductoPublico(producto) {
  // Si una mala carga deja campañas solapadas, se muestra la de mayor beneficio.
  // El panel de administración impedirá ese caso antes de llegar a producción.
  const promocion = (producto.promociones ?? []).reduce((mejorPromocion, enlace) => {
    if (!mejorPromocion || enlace.promocion.porcentajeDescuento > mejorPromocion.porcentajeDescuento) {
      return enlace.promocion
    }

    return mejorPromocion
  }, null)

  return {
    id: producto.id,
    sku: producto.sku,
    slug: producto.slug,
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    precio: producto.precio,
    precioAnterior: producto.precioAnterior,
    oferta: promocion
      ? {
          id: promocion.id,
          slug: promocion.slug,
          nombre: promocion.nombre,
          porcentajeDescuento: promocion.porcentajeDescuento,
          terminaEn: promocion.terminaEn,
        }
      : null,
    stock: producto.stock,
    disponible: calcularDisponible(producto),
    estadoStock: calcularEstadoStock(producto),
    origen: producto.origen,
    contenidoCantidad: producto.contenidoCantidad ? Number(producto.contenidoCantidad) : null,
    contenidoUnidad: producto.contenidoUnidad,
    pesoDespachoGramos: producto.pesoDespachoGramos,
    codigoBarras: producto.codigoBarras,
    precioPorUnidad: crearPrecioPorUnidad(producto),
    // Agregado de reseñas (denormalizado en el producto). promedio a un decimal
    // o null si aún no tiene reseñas; conteo para el "(N)" de las tarjetas.
    resenas: {
      promedio:
        producto.resenaConteo > 0
          ? Number((producto.resenaSuma / producto.resenaConteo).toFixed(1))
          : null,
      conteo: producto.resenaConteo ?? 0,
    },
    fechaVencimiento: producto.fechaVencimiento,
    categoria: producto.categoria,
    subcategoria: producto.subcategoria,
    subcategoriaHija: producto.subcategoriaHija,
    marca: producto.marca,
    etiquetas: producto.etiquetas.map((enlace) => enlace.etiqueta),
    atributos: (producto.atributos ?? []).map(({ atributo, opcion }) => ({
      atributo: { id: atributo.id, nombre: atributo.nombre, slug: atributo.slug },
      opcion: { id: opcion.id, nombre: opcion.nombre, slug: opcion.slug },
    })),
    imagenes: producto.imagenes.map((imagen) => ({
      url: imagen.url,
      alt: imagen.textoAlternativo,
      orden: imagen.orden,
    })),
  }
}

function crearFiltrosPublicados({ query, categoria, subcategoria, subcategoriaHija, marca, atributos, soloOfertas, soloDisponibles, precioMin, precioMax, ahora, slugsPorTexto } = {}, camposProducto) {
  const where = { estado: 'PUBLICADO' }

  // Solo añadimos condiciones que llegaron desde la capa HTTP. Así Prisma
  // genera una consulta acotada y no cargamos el catálogo completo en Node.
  if (categoria) {
    where.categoria = { slug: categoria }
  }

  if (subcategoria) {
    where.subcategoria = { slug: subcategoria }
  }

  if (subcategoriaHija) {
    where.subcategoriaHija = { slug: subcategoriaHija }
  }

  // Prisma traduce esta comparación de columnas a SQL: stock > stock_reservado.
  // Es la misma regla que calcularDisponible, pero filtrada en la base de datos.
  if (soloDisponibles && camposProducto) {
    where.stock = { gt: camposProducto.stockReservado }
  }

  // Filtro por marca(s): una o varias, por slug (checkboxes del sidebar).
  if (Array.isArray(marca) && marca.length > 0) {
    where.marca = { slug: { in: marca } }
  }

  // Cada atributo seleccionado debe coincidir con su propia opción. Usamos un
  // AND de relaciones `some` porque la tabla puente tiene una fila por atributo.
  if (Array.isArray(atributos) && atributos.length > 0) {
    where.AND = atributos.map(({ atributo, opcion }) => ({
      atributos: {
        some: {
          atributo: { slug: atributo },
          opcion: { slug: opcion },
        },
      },
    }))
  }

  if (query) {
    // No basta con el nombre del producto: quien escribe "despensa" o "campo sur"
    // busca una categoría o una marca, no un producto que se llame así.
    // El nombre del producto se compara por substring (insensitive); la taxonomía
    // se resuelve aparte de forma COLAPSADA (`slugsPorTexto`), tolerante a la
    // separación (camposur == campo sur == campo-sur).
    const or = [{ nombreBusqueda: { contains: query, mode: 'insensitive' } }]

    if (slugsPorTexto) {
      if (slugsPorTexto.marca.length) or.push({ marca: { slug: { in: slugsPorTexto.marca } } })
      if (slugsPorTexto.categoria.length) or.push({ categoria: { slug: { in: slugsPorTexto.categoria } } })
      if (slugsPorTexto.subcategoria.length) or.push({ subcategoria: { slug: { in: slugsPorTexto.subcategoria } } })
      if (slugsPorTexto.subcategoriaHija.length) or.push({ subcategoriaHija: { slug: { in: slugsPorTexto.subcategoriaHija } } })
    } else {
      // Respaldo sin resolución previa: match por slug (espacios → guiones).
      const querySlug = query.replace(/\s+/g, '-')
      or.push(
        { categoria: { slug: { contains: querySlug } } },
        { subcategoria: { slug: { contains: querySlug } } },
        { subcategoriaHija: { slug: { contains: querySlug } } },
        { marca: { slug: { contains: querySlug } } },
      )
    }

    where.OR = or
  }

  // "Oferta" = promoción vigente O precio anterior cargado: la misma regla que usan las
  // tarjetas y las filas del Home. Con solo la promoción, una campaña vencida dejaba
  // /ofertas vacío mientras el resto de la tienda seguía mostrando precios rebajados.
  if (soloOfertas) {
    where.AND = [
      ...(where.AND ?? []),
      {
        OR: [
          { promociones: { some: { promocion: crearPromocionVigenteDonde(ahora) } } },
          { precioAnterior: { not: null } },
        ],
      },
    ]
  }

  if (precioMin !== undefined || precioMax !== undefined) {
    where.precio = {
      ...(precioMin !== undefined ? { gte: precioMin } : {}),
      ...(precioMax !== undefined ? { lte: precioMax } : {}),
    }
  }

  return where
}

function crearOrdenPersistido(orden) {
  const ordenPrincipal = {
    'precio-asc': { precio: 'asc' },
    'precio-desc': { precio: 'desc' },
    'nombre-asc': { nombre: 'asc' },
    // Lo último que se agregó al catálogo primero (sección "Recién agregados").
    recientes: { createdAt: 'desc' },
    // Mientras no exista un orden editorial persistido, la fecha de alta
    // conserva una relevancia estable para el catálogo.
    relevancia: { createdAt: 'asc' },
  }[orden] ?? { createdAt: 'asc' }

  // El id evita que dos productos con el mismo valor cambien de página entre consultas.
  return [ordenPrincipal, { id: 'asc' }]
}

/**
 * Aísla Prisma del servicio de productos. Recibe el cliente como dependencia
 * para que la lógica de consulta se pueda probar sin abrir PostgreSQL.
 */
export function crearRepositorioProductos(cliente = prisma) {
  return {
    async listarPublicados({ page = 1, limit = 12, orden = 'relevancia', ...filtros } = {}) {
      const ahora = filtros.ahora ?? new Date()
      const slugsPorTexto = filtros.query ? await resolverSlugsPorTexto(cliente, filtros.query) : undefined
      const where = crearFiltrosPublicados({ ...filtros, slugsPorTexto }, cliente.producto.fields)
      const productos = await cliente.producto.findMany({
        where,
        include: crearInclusionProductoPublico(ahora),
        orderBy: crearOrdenPersistido(orden),
        skip: (page - 1) * limit,
        take: limit,
      })

      return productos.map(crearProductoPublico)
    },

    async contarPublicados(filtros = {}) {
      const slugsPorTexto = filtros.query ? await resolverSlugsPorTexto(cliente, filtros.query) : undefined
      return cliente.producto.count({ where: crearFiltrosPublicados({ ...filtros, slugsPorTexto }, cliente.producto.fields) })
    },

    // Facetas del sidebar: marcas presentes en el contexto (categoría/sub/búsqueda/
    // ofertas) con su conteo, y el rango de precio. El contexto NO incluye marca ni
    // precio: así la lista de marcas y el rango no cambian al ir seleccionando.
    async facetasPublicadas(filtros = {}) {
      const slugsPorTexto = filtros.query ? await resolverSlugsPorTexto(cliente, filtros.query) : undefined
      const where = crearFiltrosPublicados({ ...filtros, slugsPorTexto }, cliente.producto.fields)
      const [marcas, precio, atributos] = await Promise.all([
        cliente.marca.findMany({
          where: { productos: { some: where } },
          select: {
            id: true,
            nombre: true,
            slug: true,
            _count: { select: { productos: { where } } },
          },
          orderBy: { nombre: 'asc' },
        }),
        cliente.producto.aggregate({ where, _min: { precio: true }, _max: { precio: true } }),
        cliente.atributoCategoria.findMany({
          where: { valores: { some: { producto: where } }, activo: true },
          select: {
            id: true,
            nombre: true,
            slug: true,
            tipo: true,
            orden: true,
            opciones: {
              where: { activa: true },
              select: {
                id: true,
                nombre: true,
                slug: true,
                orden: true,
                _count: { select: { valores: { where: { producto: where } } } },
              },
              orderBy: [{ orden: 'asc' }, { nombre: 'asc' }],
            },
          },
          orderBy: [{ orden: 'asc' }, { nombre: 'asc' }],
        }),
      ])

      return {
        marcas: marcas.map((m) => ({ id: m.id, nombre: m.nombre, slug: m.slug, total: m._count.productos })),
        precio: { min: precio._min.precio ?? 0, max: precio._max.precio ?? 0 },
        atributos: atributos.map((atributo) => ({
          id: atributo.id,
          nombre: atributo.nombre,
          slug: atributo.slug,
          tipo: atributo.tipo,
          opciones: atributo.opciones.map((opcion) => ({
            id: opcion.id,
            nombre: opcion.nombre,
            slug: opcion.slug,
            total: opcion._count.valores,
          })),
        })),
      }
    },

    async obtenerMaximoDescuentoVigente(ahora = new Date()) {
      const resumen = await cliente.promocion.aggregate({
        where: {
          ...crearPromocionVigenteDonde(ahora),
          productos: { some: { producto: { estado: 'PUBLICADO' } } },
        },
        _max: { porcentajeDescuento: true },
      })

      return resumen._max.porcentajeDescuento
    },

    // Ranking público de más vendidos de todo el tiempo: agrupa las líneas de
    // pedido por producto y suma unidades, contando solo ítems de pedidos con un
    // pago APROBADO (la misma definición de "venta" del tablero). Hidrata solo
    // los productos que siguen PUBLICADOS y conserva el orden del ranking.
    async masVendidosPublicados({ limit = 12 } = {}) {
      const ahora = new Date()
      // Sobre-pedimos: algún superventas podría estar archivado y se descarta al
      // hidratar. El índice por producto_id mantiene el groupBy barato.
      const grupos = await cliente.itemPedido.groupBy({
        by: ['productoId'],
        where: {
          productoId: { not: null },
          pedido: { pagos: { some: { estado: 'APROBADO' } } },
        },
        _sum: { cantidad: true },
        orderBy: { _sum: { cantidad: 'desc' } },
        take: limit * 3,
      })

      const ids = grupos.map((grupo) => grupo.productoId)
      if (ids.length === 0) return []

      const productos = await cliente.producto.findMany({
        where: { estado: 'PUBLICADO', id: { in: ids } },
        include: crearInclusionProductoPublico(ahora),
      })

      // findMany no respeta el orden de `in`: reordenamos según el ranking.
      const porId = new Map(productos.map((producto) => [producto.id, producto]))
      return ids
        .map((id) => porId.get(id))
        .filter(Boolean)
        .slice(0, limit)
        .map(crearProductoPublico)
    },

    async obtenerPublicadoPorSlug(slug) {
      const ahora = new Date()
      const producto = await cliente.producto.findFirst({
        where: { estado: 'PUBLICADO', slug },
        include: crearInclusionProductoPublico(ahora),
      })

      return producto ? crearProductoPublico(producto) : null
    },

    // Productos similares al de `slug`: publicados, de la misma subcategoría
    // (y, si no alcanzan, de la misma categoría), excluyendo el actual. Ordena
    // destacados primero y luego los más nuevos. Devuelve la forma pública.
    async similaresPublicados({ slug, limit = 8 }) {
      const ahora = new Date()
      const base = await cliente.producto.findFirst({
        where: { estado: 'PUBLICADO', slug },
        select: { id: true, categoriaId: true, subcategoriaId: true },
      })
      if (!base) return []

      const orden = [{ destacado: 'desc' }, { createdAt: 'desc' }]

      const porSubcategoria = base.subcategoriaId
        ? await cliente.producto.findMany({
            where: { estado: 'PUBLICADO', id: { not: base.id }, subcategoriaId: base.subcategoriaId },
            include: crearInclusionProductoPublico(ahora),
            orderBy: orden,
            take: limit,
          })
        : []

      if (porSubcategoria.length >= limit) {
        return porSubcategoria.map(crearProductoPublico)
      }

      // Completar con la misma categoría, sin repetir los ya tomados ni el actual.
      const excluidos = new Set(porSubcategoria.map((producto) => producto.id))
      excluidos.add(base.id)
      const porCategoria = await cliente.producto.findMany({
        where: { estado: 'PUBLICADO', categoriaId: base.categoriaId, id: { notIn: [...excluidos] } },
        include: crearInclusionProductoPublico(ahora),
        orderBy: orden,
        take: limit - porSubcategoria.length,
      })

      return [...porSubcategoria, ...porCategoria].map(crearProductoPublico)
    },

    // Hidrata productos públicos por una lista de ids, PRESERVANDO ese orden
    // (findMany con `in` no lo respeta). Reutilizado por favoritos; filtra a
    // PUBLICADO, así un producto archivado deja de aparecer en la lista.
    async listarPublicosPorIds(ids) {
      if (!Array.isArray(ids) || ids.length === 0) return []
      const ahora = new Date()
      const productos = await cliente.producto.findMany({
        where: { estado: 'PUBLICADO', id: { in: ids } },
        include: crearInclusionProductoPublico(ahora),
      })
      const porId = new Map(productos.map((producto) => [producto.id, producto]))
      return ids.map((id) => porId.get(id)).filter(Boolean).map(crearProductoPublico)
    },
  }
}

export const repositorioProductos = crearRepositorioProductos()
