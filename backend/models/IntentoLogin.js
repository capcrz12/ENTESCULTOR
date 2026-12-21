const { model, Schema } = require('mongoose')

// Intentos de login fallidos (y correos de recuperación pedidos) por clave, para limitar los
// intentos seguidos (#32). Se guardan en MongoDB y no en memoria porque en Vercel cada
// instancia serverless tendría su propio contador. MongoDB borra solo los documentos caducados.
const intentoLoginSchema = new Schema({
  clave: { type: String, required: true, unique: true },
  intentos: { type: Number, default: 0 },
  expira: { type: Date, required: true, expires: 0 },
})

module.exports = model('IntentoLogin', intentoLoginSchema)
