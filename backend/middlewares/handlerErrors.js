const ERROR_HANDLERS = {
  CastError: res =>
    res.status(400).send({ error: 'El identificador no tiene un formato válido' }),

  ValidationError: (res, { message }) =>
    res.status(409).send({ error: message }),

  JsonWebTokenError: res =>
    res.status(401).json({ error: 'El token de sesión no es válido. Vuelve a iniciar sesión' }),

  TokenExpiredError: res =>
    res.status(401).json({ error: 'La sesión ha caducado. Vuelve a iniciar sesión' }),

  // Índice unique de MongoDB: por ejemplo, un nombre de usuario que ya existe (#85)
  MongoServerError: (res, error) => {
    if (error.code !== 11000) return ERROR_HANDLERS.defaultError(res)
    const campo = Object.keys(error.keyValue || error.keyPattern || {})[0]
    res.status(409).send({ error: campo ? `Ya existe un usuario con ese ${campo}` : 'Ese valor ya existe' })
  },

  defaultError: res => res.status(500).send({ error: 'Error interno del servidor' })
}

// Express solo reconoce un middleware de errores si tiene exactamente 4 parámetros
// eslint-disable-next-line no-unused-vars
module.exports = (error, request, response, next) => {
  console.error(error.name, error.message)
  const handler = ERROR_HANDLERS[error.name] || ERROR_HANDLERS.defaultError

  handler(response, error)
}
