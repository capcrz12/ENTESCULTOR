const {model, Schema} = require('mongoose')
// Desde la versión 6 el paquete es un módulo ES: require() devuelve { default: plugin } (#85)
const moduloUnique = require('mongoose-unique-validator')
const uniqueValidator = moduloUnique.default ?? moduloUnique

const usuariosSchema = new Schema({
  nombre: String,
  nombreUsuario: {
    type: String,
    unique: true
  },
  passwordHash: String,
  email: {
    type: String,
    unique: true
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

usuariosSchema.plugin(uniqueValidator)

const Usuario = model('Usuario', usuariosSchema)

module.exports = Usuario