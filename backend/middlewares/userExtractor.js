const jwt = require('jsonwebtoken')

// Comprueba que la petición trae un JWT válido en la cabecera Authorization ("Bearer <token>").
// Responde siempre 401 con un mensaje claro: nunca deja escapar una excepción (que acabaría en 500).
module.exports = (request, response, next) => {
  const authorization = request.get('authorization')
  let token = ''

  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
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

  request.userId = decodedToken.id
  next()
}
