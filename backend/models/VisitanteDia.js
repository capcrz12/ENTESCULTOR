const { model, Schema } = require('mongoose')

// Visitantes del día para contar los únicos (#63). `huella` es un hash de IP + navegador + una sal
// que cambia cada día y se descarta: con ella no se puede volver a la IP, y al día siguiente ni
// siquiera se puede saber si dos huellas eran de la misma persona. MongoDB los borra a las 26 h.
const visitanteDiaSchema = new Schema({
  fecha: { type: String, required: true },
  huella: { type: String, required: true },
  rutas: [String],
  creado: { type: Date, default: Date.now, expires: 26 * 60 * 60 },
})

visitanteDiaSchema.index({ fecha: 1, huella: 1 }, { unique: true })

module.exports = model('VisitanteDia', visitanteDiaSchema)
