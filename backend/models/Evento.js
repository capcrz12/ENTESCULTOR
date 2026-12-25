const {model, Schema} = require('mongoose')

const eventosSchema = new Schema({
  title: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: [300, 'Es demasiado largo (máximo 300 caracteres)'] },
  // Dirección en la web (#83). La pone slug.js al crearlo; los antiguos, scripts/ponerSlugs.js
  slug: { type: String, unique: true, sparse: true },
  fecha: { type: String, trim: true, maxlength: [100, 'Es demasiado largo (máximo 100 caracteres)'] },
  // Los tres son opcionales (#53). `fechaFin`, solo si dura más de un día; sus reglas están en fechasEvento.js
  fechaFin: { type: String, trim: true, maxlength: [10, 'Es demasiado largo (máximo 10 caracteres)'] },
  lugar: { type: String, trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  horario: { type: String, trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  nota: { type: String, trim: true, maxlength: [20000, 'Es demasiado largo (máximo 20000 caracteres)'] },
  url: { type: String, trim: true, maxlength: [2000, 'Es demasiado largo (máximo 2000 caracteres)'] },
  enlace: { type: String, trim: true, maxlength: [2000, 'Es demasiado largo (máximo 2000 caracteres)'] },
  // Si sale en la línea de tiempo de la página del autor (#54)
  enTrayectoria: { type: Boolean, default: false },
  images: [String]
}, { timestamps: true }) // updatedAt, para el sitemap (#50)

// Transformamos el toJSON para poder quitar _id y __v
eventosSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v
  }
})

const Evento = model('Evento', eventosSchema)

module.exports = Evento