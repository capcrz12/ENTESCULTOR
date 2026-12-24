const {model, Schema} = require('mongoose')

const articulosSchema = new Schema({
  title: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: [300, 'Es demasiado largo (máximo 300 caracteres)'] },
  // Dirección en la web (#83). La pone slug.js al crearlo; los antiguos, scripts/ponerSlugs.js
  slug: { type: String, unique: true, sparse: true },
  fecha: { type: String, trim: true, maxlength: [100, 'Es demasiado largo (máximo 100 caracteres)'] },
  texto: { type: String, trim: true, maxlength: [20000, 'Es demasiado largo (máximo 20000 caracteres)'] },
  // Si sale en la línea de tiempo de la página del autor (#54)
  enTrayectoria: { type: Boolean, default: false },
  image: String,
  url: { type: String, trim: true, maxlength: [2000, 'Es demasiado largo (máximo 2000 caracteres)'] }
}, { timestamps: true }) // updatedAt, para el sitemap (#50)

// Transformamos el toJSON para poder quitar _id y __v
articulosSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v
  }
})

const Articulo = model('Articulo', articulosSchema)

module.exports = Articulo