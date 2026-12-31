import { z } from 'zod'

// Fecha opcional: el editor manda "" al vaciar el campo → null. Un valor ISO se
// convierte a Date; null pasa tal cual.
const fechaOpcional = z.preprocess(
  (valor) => (valor === '' || valor == null ? null : valor),
  z.coerce.date().nullable(),
)

// Enlace opcional: acepta URL externa o ruta interna ("/#catalogo"); "" → null.
const enlaceOpcional = z.preprocess(
  (valor) => {
    if (valor == null) return null
    const texto = String(valor).trim()
    return texto === '' ? null : texto
  },
  z
    .string()
    .max(500)
    // Solo http(s) o ruta interna: un "javascript:..." acabaría en un href público.
    .regex(/^(https?:\/\/|\/(?!\/))/i, 'Usa una URL https:// o una ruta interna.')
    .nullable(),
)

// Texto opcional corto (etiqueta, texto del botón): "" → null.
const textoOpcional = (max) =>
  z.preprocess(
    (valor) => {
      if (valor == null) return null
      const texto = String(valor).trim()
      return texto === '' ? null : texto
    },
    z.string().max(max).nullable(),
  )

// Descuento opcional para la burbuja del hero: el editor manda "" al vaciarlo.
const descuentoOpcional = z.preprocess(
  (valor) => (valor === '' || valor == null ? null : Number(valor)),
  z.number().int().min(1).max(99).nullable(),
)

const camposHero = {
  estilo: z.enum(['imagen', 'producto']).optional(),
  etiqueta: textoOpcional(60).optional(),
  textoBoton: textoOpcional(40).optional(),
  descuento: descuentoOpcional.optional(),
}

// Crear: la imagen (imagenUrl + storageKey) ya se subió aparte y llega en el body.
export const esquemaBannerNuevo = z
  .object({
    titulo: z.string().trim().min(2).max(160),
    imagenUrl: z.string().url().max(600),
    storageKey: z.string().max(255).nullable().optional(),
    enlace: enlaceOpcional.optional(),
    ...camposHero,
    orden: z.number().int().min(0).max(9999).optional(),
    activo: z.boolean().optional(),
    empiezaEn: fechaOpcional.optional(),
    terminaEn: fechaOpcional.optional(),
  })
  .strict()

// Actualizar: todo opcional (edición parcial).
export const esquemaBannerCambios = z
  .object({
    titulo: z.string().trim().min(2).max(160).optional(),
    imagenUrl: z.string().url().max(600).optional(),
    storageKey: z.string().max(255).nullable().optional(),
    enlace: enlaceOpcional.optional(),
    ...camposHero,
    orden: z.number().int().min(0).max(9999).optional(),
    activo: z.boolean().optional(),
    empiezaEn: fechaOpcional.optional(),
    terminaEn: fechaOpcional.optional(),
  })
  .strict()

export function validarBannerNuevo(datos) {
  return esquemaBannerNuevo.safeParse(datos)
}

export function validarBannerCambios(datos) {
  return esquemaBannerCambios.safeParse(datos)
}
