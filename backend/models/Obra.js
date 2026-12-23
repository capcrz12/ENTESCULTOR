const {model, Schema} = require('mongoose')

// Año de ejecución (#82): un entero desde 1900 hasta el año actual
const anio = {
  type: Number,
  validate: {
    validator: (valor) => valor == null || (Number.isInteger(valor) && valor >= 1900 && valor <= new Date().getFullYear()),
    message: () => `El año tiene que estar entre 1900 y ${new Date().getFullYear()}`,
  },
}

const obrasSchema = new Schema({
  // Validación del PUT /:id unificado (#33) y de la creación
  title: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  // Dirección en la web (#42). La pone slug.js al crear la obra; las antiguas, scripts/ponerSlugs.js
  slug: { type: String, unique: true, sparse: true },
  images: [String],
  material: { type: String, trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  largo: { type: Number, min: [0, 'Las medidas no pueden ser negativas'] },
  ancho: { type: Number, min: [0, 'Las medidas no pueden ser negativas'] },
  alto: { type: Number, min: [0, 'Las medidas no pueden ser negativas'] },
  // Texto del autor, sin HTML; los saltos de línea se respetan
  descripcion: { type: String, trim: true, default: '', maxlength: [3000, 'La descripción es demasiado larga (máximo 3000 caracteres)'] },
  // Si llevó más de un año, anioFin es el último. Que vayan en orden se mira en el controlador
  anioInicio: anio,
  anioFin: anio,
  serieId: {
    type: Schema.Types.ObjectId,
    ref: 'Serie'
  }
  // updatedAt es la fecha del sitemap (#50). Las obras anteriores la tienen desde que se editan
}, { timestamps: true })

// Transformamos el toJSON para poder quitar _id y __v
obrasSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v
  }
})

const Obra = model('Obra', obrasSchema)

module.exports = Obra