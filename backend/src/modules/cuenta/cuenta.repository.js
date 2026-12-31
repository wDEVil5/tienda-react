import { prisma } from '../../lib/prisma.js'

// `db` es el cliente de Prisma. Se llama así (y no `cliente`) para no chocar con
// el modelo de dominio Cliente: aquí `db.cliente` es la tabla de compradores.
export function crearRepositorioCuenta(db = prisma) {
  return {
    buscarClienteActivoPorEmail(email) {
      return db.cliente.findFirst({ where: { email, activo: true } })
    },

    buscarClienteActivoPorId(id) {
      return db.cliente.findFirst({ where: { id, activo: true } })
    },

    crearCliente({ nombre, email, passwordHash, telefono }) {
      return db.cliente.create({
        data: { nombre, email, passwordHash, telefono },
      })
    },

    buscarClienteActivoPorGoogleId(googleId) {
      return db.cliente.findFirst({ where: { googleId, activo: true } })
    },

    // Cuenta creada solo con Google: sin passwordHash (login por contraseña queda
    // deshabilitado hasta que el cliente defina una por "recuperar contraseña").
    crearClienteGoogle({ nombre, email, googleId }) {
      return db.cliente.create({
        data: { nombre, email, googleId },
      })
    },

    // Fusión por email: el registro por contraseña no verifica el correo, así que
    // quien lo registró primero podría no ser su dueño. Google sí lo verificó:
    // al enlazar se descarta la contraseña previa y se cierran sus sesiones (el
    // dueño real puede fijar otra con "recuperar contraseña").
    enlazarGoogle(id, googleId, ahora = new Date()) {
      return db.$transaction(async (tx) => {
        await tx.sesionCliente.updateMany({
          where: { clienteId: id, revocadaEn: null },
          data: { revocadaEn: ahora },
        })
        return tx.cliente.update({
          where: { id },
          data: { googleId, passwordHash: null },
        })
      })
    },

    // El id viene siempre de una sesión validada; nunca de un campo enviado
    // por el navegador. Email y passwordHash no pertenecen a este update.
    actualizarPerfilCliente(id, { nombre, telefono }) {
      return db.cliente.update({
        where: { id },
        data: { nombre, telefono },
      })
    },

    // La clave nueva y la revocación de OTROS dispositivos deben confirmarse
    // juntas: una falla nunca deja la contraseña cambiada con sesiones viejas.
    actualizarContrasenaYRevocarOtrasSesiones({ clienteId, passwordHash, tokenHashActual, ahora }) {
      return db.$transaction(async (tx) => {
        await tx.cliente.update({ where: { id: clienteId }, data: { passwordHash } })
        await tx.sesionCliente.updateMany({
          where: {
            clienteId,
            tokenHash: { not: tokenHashActual },
            revocadaEn: null,
            expiraEn: { gt: ahora },
          },
          data: { revocadaEn: ahora },
        })
      })
    },

    // Recuperación de contraseña: cambia la clave y revoca TODAS las sesiones
    // (no hay sesión "actual" que preservar, a diferencia del cambio con la clave
    // vigente). Transaccional: nunca deja la clave nueva con sesiones viejas vivas.
    restablecerContrasena({ clienteId, passwordHash, ahora }) {
      return db.$transaction(async (tx) => {
        await tx.cliente.update({ where: { id: clienteId }, data: { passwordHash } })
        await tx.sesionCliente.updateMany({
          where: { clienteId, revocadaEn: null, expiraEn: { gt: ahora } },
          data: { revocadaEn: ahora },
        })
      })
    },

    crearSesion({ clienteId, tokenHash, expiraEn }) {
      return db.sesionCliente.create({
        data: { clienteId, tokenHash, expiraEn },
      })
    },

    buscarSesionActivaPorHash(tokenHash, ahora) {
      return db.sesionCliente.findFirst({
        where: {
          tokenHash,
          revocadaEn: null,
          expiraEn: { gt: ahora },
          cliente: { activo: true },
        },
        include: { cliente: true },
      })
    },

    revocarSesionPorHash(tokenHash, ahora) {
      return db.sesionCliente.updateMany({
        where: { tokenHash, revocadaEn: null, expiraEn: { gt: ahora } },
        data: { revocadaEn: ahora },
      })
    },

    // Cierra toda sesión vigente del cliente, incluida la que hizo la petición.
    // No tocamos sesiones ya vencidas o revocadas porque no son reutilizables.
    revocarTodasLasSesiones(clienteId, ahora) {
      return db.sesionCliente.updateMany({
        where: { clienteId, revocadaEn: null, expiraEn: { gt: ahora } },
        data: { revocadaEn: ahora },
      })
    },

    // Borrado duro del cliente. El schema hace el resto: direcciones, sesiones y
    // tokens se borran en cascada; los pedidos y avisos quedan disociados
    // (clienteId → null) para conservar el historial de compra del negocio.
    eliminarCliente(clienteId) {
      return db.cliente.delete({ where: { id: clienteId } })
    },
  }
}

export const repositorioCuenta = crearRepositorioCuenta()
