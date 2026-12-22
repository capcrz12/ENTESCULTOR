const IntentoLogin = require('../models/IntentoLogin')

// IP del cliente. En Vercel, x-forwarded-for la pone la propia plataforma (no se puede falsear).
const ipCliente = (request) =>
  String(request.get('x-real-ip') || request.get('x-forwarded-for') || request.ip || '').split(',')[0].trim()

// Limita los intentos seguidos por clave (IP + lo que diga `extraerClave`, por ejemplo el usuario)
// dentro de una ventana de tiempo. Pasado el límite responde 429 con Retry-After.
// El middleware solo comprueba: cada ruta decide qué cuenta como intento (request.limite.contar())
// y cuándo se olvidan los anteriores (request.limite.reiniciar(), por ejemplo tras un login correcto).
// Con dos límites en la misma ruta, `propiedad` da a cada uno su nombre en request (#108).
const limiteIntentos = ({ prefijo, maximo, ventanaMs, extraerClave = () => '', propiedad = 'limite' }) => async (request, response, next) => {
  const clave = `${prefijo}:${ipCliente(request)}:${String(extraerClave(request) || '').toLowerCase().slice(0, 100)}`

  try {
    const actual = await IntentoLogin.findOne({ clave, expira: { $gt: new Date() } })
    if (actual && actual.intentos >= maximo) {
      const segundos = Math.max(1, Math.ceil((actual.expira - Date.now()) / 1000))
      response.set('Retry-After', String(segundos))
      return response.status(429).json({
        error: `Demasiados intentos seguidos. Vuelve a intentarlo dentro de ${Math.ceil(segundos / 60)} minutos`,
      })
    }

    request[propiedad] = {
      contar: async () => {
        const ahora = new Date()
        const sumado = await IntentoLogin.findOneAndUpdate(
          { clave, expira: { $gt: ahora } },
          { $inc: { intentos: 1 } },
          { returnDocument: 'after' }
        )
        if (!sumado) {
          await IntentoLogin.findOneAndUpdate(
            { clave },
            { $set: { intentos: 1, expira: new Date(ahora.getTime() + ventanaMs) } },
            { upsert: true }
          )
        }
      },
      reiniciar: () => IntentoLogin.deleteOne({ clave }),
    }
    next()
  } catch (error) {
    next(error)
  }
}

module.exports = limiteIntentos
// También la usa la analítica para las huellas de visitante (#63)
module.exports.ipCliente = ipCliente
