const { model, Schema } = require('mongoose')

// Sal aleatoria del día para las huellas de visitante (#63). MongoDB la borra a las 26 h de crearla
// (siempre después de acabar su día): sin ella, las huellas de ese día ya no se pueden recalcular.
const salDiariaSchema = new Schema({
  fecha: { type: String, required: true, unique: true },
  sal: { type: String, required: true },
  creado: { type: Date, default: Date.now, expires: 26 * 60 * 60 },
})

module.exports = model('SalDiaria', salDiariaSchema)
