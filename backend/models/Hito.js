const { model, Schema } = require('mongoose')
const { anio } = require('../periodo')

// Un momento de la trayectoria del autor que no tiene página propia (#54): un premio, un congreso, un
// certamen que dirigió… Los eventos y artículos que salen en ella se marcan con `enTrayectoria`.
const hitoSchema = new Schema({
  title: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: [300, 'Es demasiado largo (máximo 300 caracteres)'] },
  anioInicio: { ...anio, required: [true, 'El año es obligatorio'] },
  anioFin: anio,
  descripcion: { type: String, trim: true, default: '', maxlength: [1000, 'La descripción es demasiado larga (máximo 1000 caracteres)'] },
  image: { type: String, default: '' },
}, { timestamps: true })

// Transformamos el toJSON para poder quitar _id y __v
hitoSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id
    delete returnedObject._id
    delete returnedObject.__v
  },
})

module.exports = model('Hito', hitoSchema)
