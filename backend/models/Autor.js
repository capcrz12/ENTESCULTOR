const {model, Schema} = require('mongoose')

const autorSchema = new Schema({
  texto: { type: String, trim: true, maxlength: [50000, 'Es demasiado largo (máximo 50000 caracteres)'] },
  // El texto en que cuenta por qué trabaja en escultura, con su título (#54)
  tituloTrabajo: { type: String, trim: true, maxlength: [300, 'Es demasiado largo (máximo 300 caracteres)'] },
  textoTrabajo: { type: String, trim: true, maxlength: [20000, 'Es demasiado largo (máximo 20000 caracteres)'] },
  // La primera es el retrato; las demás, del taller (#54)
  images: [String],
  // Donde estaba el retrato antes de `images`: solo se lee, mientras no se guarden fotos nuevas
  image: String
})

autorSchema.post('init', (autor) => {
  if (!autor.images.length && autor.image) autor.images = [autor.image]
})

// Transformamos el toJSON para poder quitar _id y __v
autorSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v
    returnedObject.image = returnedObject.images[0] || ''
  }
})

const Autor = model('Autor', autorSchema)

module.exports = Autor