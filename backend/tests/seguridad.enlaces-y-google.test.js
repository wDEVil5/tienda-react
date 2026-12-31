import assert from 'node:assert/strict'
import test from 'node:test'
import { validarBannerCambios } from '../src/modules/banners/banners.validacion.js'
import { esquemaIdentidad } from '../src/modules/identidad/identidad.validacion.js'
import { crearRepositorioCuenta } from '../src/modules/cuenta/cuenta.repository.js'

test('banner: enlace acepta https y rutas internas, rechaza javascript: y //host', () => {
  for (const enlace of ['https://tienda.cl/oferta', 'http://tienda.cl', '/#catalogo', '/catalogo?x=1']) {
    assert.equal(validarBannerCambios({ enlace }).success, true, enlace)
  }
  for (const enlace of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', '//evil.com', 'tienda.cl']) {
    assert.equal(validarBannerCambios({ enlace }).success, false, enlace)
  }
  // Vacío = sin enlace (se normaliza a null).
  assert.equal(validarBannerCambios({ enlace: '' }).data.enlace, null)
})

test('identidad: las redes solo aceptan URL http(s) y permiten vacío', () => {
  const valida = {
    nombre: 'Tienda',
    email: 'a@b.cl',
    telefono: '123456',
    direccion: 'Calle 123',
    horario: Array.from({ length: 7 }, () => ({ abierto: false, apertura: '09:00', cierre: '18:00' })),
    whatsapp: '',
    instagram: 'https://instagram.com/tienda',
    facebook: '',
    tiktok: '',
  }
  const ok = esquemaIdentidad.safeParse(valida)
  assert.equal(ok.success, true)
  assert.equal(ok.data.facebook, null)

  const malo = esquemaIdentidad.safeParse({ ...valida, instagram: 'javascript:alert(1)' })
  assert.equal(malo.success, false)
})

test('enlazarGoogle: descarta la contraseña previa y revoca las sesiones de la cuenta', async () => {
  const llamadas = []
  const tx = {
    sesionCliente: { updateMany: async (args) => llamadas.push(['sesiones', args]) },
    cliente: {
      update: async (args) => {
        llamadas.push(['cliente', args])
        return { id: args.where.id }
      },
    },
  }
  const repo = crearRepositorioCuenta({ $transaction: (fn) => fn(tx) })
  const ahora = new Date('2026-01-01T00:00:00Z')

  await repo.enlazarGoogle('c1', 'g-123', ahora)

  assert.deepEqual(llamadas[0], [
    'sesiones',
    { where: { clienteId: 'c1', revocadaEn: null }, data: { revocadaEn: ahora } },
  ])
  assert.deepEqual(llamadas[1], [
    'cliente',
    { where: { id: 'c1' }, data: { googleId: 'g-123', passwordHash: null } },
  ])
})
