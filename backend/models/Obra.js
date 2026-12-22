const {model, Schema} = require('mongoose')

const obrasSchema = new Schema({
  // Validación del PUT /:id unificado (#33) y de la creación
  title: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  images: [String],
  material: { type: String, trim: true, maxlength: [200, 'Es demasiado largo (máximo 200 caracteres)'] },
  largo: { type: Number, min: [0, 'Las medidas no pueden ser negativas'] },
  ancho: { type: Number, min: [0, 'Las medidas no pueden ser negativas'] },
  alto: { type: Number, min: [0, 'Las medidas no pueden ser negativas'] },
  serieId: {
    type: Schema.Types.ObjectId,
    ref: 'Serie'
  }
})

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