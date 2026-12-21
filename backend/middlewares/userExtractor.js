const jwt = require('jsonwebtoken')

const { leerCookieSesion } = require('../sesion')

// Comprueba que la petición trae un JWT válido: en la cookie de sesión httpOnly (#32) o, mientras
// dure la transición, en la cabecera Authorization ("Bearer <token>").
// Responde siempre 401 con un mensaje claro: nunca deja escapar una excepción (que acabaría en 500).
module.exports = (request, response, next) => {
  let token = leerCookieSesion(request)

  const authorization = request.get('authorization')
  if (!token && authorization && authorization.toLowerCase().startsWith('bearer ')) {
    token = authorization.substring(7).trim()
  }

  if (!token || token === 'null' || token === 'undefined') {
    return response.status(401).json({ error: 'Falta el token de sesión. Vuelve a iniciar sesión' })
  }

  let decodedToken
  try {
    decodedToken = jwt.verify(token, process.env.SECRET)
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return response.status(401).json({ error: 'La sesión ha caducado. Vuelve a iniciar sesión' })
    }
    return response.status(401).json({ error: 'El token de sesión no es válido. Vuelve a iniciar sesión' })
  }

  if (!decodedToken || !decodedToken.id) {
    return response.status(401).json({ error: 'El token de sesión no es válido. Vuelve a iniciar sesión' })
  }

  // Todos los tokens que emite el backend caducan (login: 24 h). Uno sin fecha de caducidad
  // es antiguo o no lo hemos emitido nosotros: se rechaza aunque la firma sea correcta.
  if (typeof decodedToken.exp !== 'number') {
    return response.status(401).json({ error: 'El token de sesión no es válido. Vuelve a iniciar sesión' })
  }

  // Solo los tokens de sesión: el de recuperación de contraseña (tipo 'reset') no abre el panel (#99)
  if (decodedToken.tipo !== 'sesion') {
    return response.status(401).json({ error: 'La sesión no es válida. Vuelve a iniciar sesión' })
  }

  request.userId = decodedToken.id
  next()
}
