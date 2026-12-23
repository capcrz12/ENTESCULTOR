const {model, Schema} = require('mongoose')

// Año de ejecución (#82): un entero desde 1900 hasta el año actual
const anio = {
  type: Number,
  validate: {
    validator: (valor) => valor == null || (Number.isInteger(valor) && valor >= 1900 && valor <= new Date().getFullYear()),
    message: () => `El año tiene que estar entre 1900 y ${new Date().getFullYear()}`,
  },
}

// Un cuadrado de una foto, [x, y, lado], en px de la original
const recorte = {
  type: [Number],
  validate: {
    validator: (valor) => valor?.length === 3 && valor.every((n) => Number.isInteger(n) && n >= 0 && n <= 50000) && valor[2] >= 100,
    message: 'El encuadre de la portada no es válido',
  },
}

// Lo que se ve de la obra en la portada de la web (#134): una foto suya, o la portada de su serie, y el
// cuadrado que se enseña. `movil` es el del móvil, solo si es distinto.
const portada = new Schema({
  foto: { type: String, required: [true, 'Falta la foto de la portada'] },
  recorte,
  movil: { ...recorte, default: undefined },
}, { _id: false })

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
  // Sin este campo, o con null, la obra no sale en la portada
  portada,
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