const ERROR_HANDLERS = {
  CastError: (res, error) =>
    res.status(400).send({
      error: error.kind === 'ObjectId'
        ? 'El identificador no tiene un formato válido'
        : `El campo ${error.path} no tiene un formato válido`
    }),

  // Validación del esquema (#33): se devuelven los mensajes de cada campo, ya en español
  ValidationError: (res, error) =>
    res.status(400).send({
      error: Object.values(error.errors || {}).map((e) => e.kind === 'ObjectId' || e.name === 'CastError'
        ? `El campo ${e.path} no tiene un formato válido`
        : e.message).join('. ') || error.message
    }),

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
  // Errores al leer el cuerpo (express.json): demasiado grande o JSON mal formado (#110)
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'La petición es demasiado grande' })
  }
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' })
  }
  const handler = ERROR_HANDLERS[error.name] || ERROR_HANDLERS.defaultError

  handler(response, error)
}
