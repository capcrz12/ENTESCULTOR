const {model, Schema} = require('mongoose')

// nombreUsuario y email son únicos gracias a los índices unique de MongoDB: si se repiten,
// save() falla con el error E11000 y handlerErrors responde 409 (#85)
const usuariosSchema = new Schema({
  nombre: String,
  nombreUsuario: {
    type: String,
    unique: true
  },
  passwordHash: String,
  email: {
    type: String,
    // sparse: el índice único ignora a los usuarios sin email, así puede haber varios (#97).
    // En una base con el índice antiguo hay que migrarlo: scripts/migrarIndiceEmail.js
    unique: true,
    sparse: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El email no tiene un formato válido']
  },
  admin: Boolean
})

// Transformamos el toJSON para poder quitar _id y __v
usuariosSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v

    // IMPORTANTE NO DEVOLVER LA CONTRASEÑA DEL USUARIO
    delete returnedObject.passwordHash
  }
})

const Usuario = model('Usuario', usuariosSchema)

module.exports = Usuario