const jwt = require('jsonwebtoken')

const Usuario = require('../models/Usuario')
const { huellaPassword, leerCookieSesion } = require('../sesion')

// Comprueba que la petición trae un JWT válido: en la cookie de sesión httpOnly (#32) o, mientras
// dure la transición, en la cabecera Authorization ("Bearer <token>").
// Además, el usuario tiene que seguir existiendo y con la misma contraseña que al entrar (#109).
// Si algo no vale responde 401 con un mensaje claro. Solo si falla la base de datos responde 500: la sesión
// puede ser buena, así que no hay que echar a nadie.
// Deja el usuario en request.usuario.
module.exports = async (request, response, next) => {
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

  try {
    const usuario = await Usuario.findById(decodedToken.id)
    if (!usuario || decodedToken.huella !== huellaPassword(usuario)) {
      return response.status(401).json({ error: 'La sesión no es válida. Vuelve a iniciar sesión' })
    }
    request.usuario = usuario
  } catch (error) {
    return next(error)
  }
  next()
}
