const {model, Schema} = require('mongoose')

const criticasSchema = new Schema({
  autor: { type: String, required: [true, 'El autor es obligatorio'], trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  // Dirección en la web (#83). La pone slug.js al crearlo; los antiguos, scripts/ponerSlugs.js
  slug: { type: String, unique: true, sparse: true },
  fecha: { type: String, trim: true, maxlength: [100, 'Es demasiado largo (máximo 100 caracteres)'] },
  texto: { type: String, trim: true, maxlength: [20000, 'Es demasiado largo (máximo 20000 caracteres)'] },
  images: [String]
}, { timestamps: true }) // updatedAt, para el sitemap (#50)

// Transformamos el toJSON para poder quitar _id y __v
criticasSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v
  }
})

const Critica = model('Critica', criticasSchema)

module.exports = Critica