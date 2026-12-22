const IntentoLogin = require('../models/IntentoLogin')

// IP del cliente. En Vercel, x-forwarded-for la pone la propia plataforma (no se puede falsear).
const ipCliente = (request) =>
  String(request.get('x-real-ip') || request.get('x-forwarded-for') || request.ip || '').split(',')[0].trim()

// Suma un intento a la clave y devuelve el documento ya sumado, en una sola operación de MongoDB:
// así dos peticiones simultáneas no pueden leer las dos el contador antes de que ninguna sume (#115).
const sumarIntento = async (clave, ventanaMs, reintento = false) => {
  const ahora = new Date()
  // Dentro de la ventana: +1
  const sumado = await IntentoLogin.findOneAndUpdate(
    { clave, expira: { $gt: ahora } },
    { $inc: { intentos: 1 } },
    { returnDocument: 'after' }
  )
  if (sumado) return sumado
  // Sin documento, o con la ventana ya caducada (el TTL de MongoDB tarda hasta un minuto en
  // borrarlo): ventana nueva. El filtro solo casa si sigue caducado, así que si otra petición
  // acaba de abrir la ventana, el upsert choca con el índice único y se vuelve a sumar arriba.
  try {
    return await IntentoLogin.findOneAndUpdate(
      { clave, expira: { $lte: ahora } },
      { $set: { intentos: 1, expira: new Date(ahora.getTime() + ventanaMs) } },
      { upsert: true, returnDocument: 'after' }
    )
  } catch (error) {
    if (error.code !== 11000 || reintento) throw error
    return sumarIntento(clave, ventanaMs, true)
  }
}

// Limita las peticiones por clave (IP + lo que diga `extraerClave`, por ejemplo el usuario) dentro
// de una ventana de tiempo. Pasado el límite responde 429 con Retry-After.
// Cada petición cuenta como intento al llegar, antes de hacer nada (#115). La ruta decide cuándo se
// olvidan los anteriores con request.limite.reiniciar(), por ejemplo tras un login correcto.
// Con dos límites en la misma ruta, `propiedad` da a cada uno su nombre en request (#108).
const limiteIntentos = ({ prefijo, maximo, ventanaMs, extraerClave = () => '', propiedad = 'limite' }) => async (request, response, next) => {
  const clave = `${prefijo}:${ipCliente(request)}:${String(extraerClave(request) || '').toLowerCase().slice(0, 100)}`

  try {
    const actual = await sumarIntento(clave, ventanaMs)
    if (actual.intentos > maximo) {
      const segundos = Math.max(1, Math.ceil((actual.expira - Date.now()) / 1000))
      response.set('Retry-After', String(segundos))
      return response.status(429).json({
        error: `Demasiados intentos seguidos. Vuelve a intentarlo dentro de ${Math.ceil(segundos / 60)} minutos`,
      })
    }

    request[propiedad] = {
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
