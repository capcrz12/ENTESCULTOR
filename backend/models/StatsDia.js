const { model, Schema } = require('mongoose')

// Estadísticas de visitas agregadas por día y página (#63): un documento por (fecha, ruta), así la
// colección crece con el número de páginas y días, no con el de visitas. No se guarda nada que
// identifique a nadie: ni IP, ni navegador, ni cookies.
//
// - ruta: la página ('/series/Mitos'), '*' para toda la web u 'obra:<id>' para una obra
//   (y lo mismo con 'evento', 'articulo' y 'critica', #83).
// - fecha y porHora van en hora de Madrid.
// - Las claves de los mapas no pueden llevar puntos (MongoDB): en los dominios se guardan como «·».
const contador = { type: Map, of: Number, default: () => ({}) }

const statsDiaSchema = new Schema({
  fecha: { type: String, required: true }, // 'AAAA-MM-DD'
  ruta: { type: String, required: true },
  tipo: String, // inicio, series, serie, autor, articulos, eventos, criticas, obra, evento, articulo, critica, privacidad, contacto, total
  refId: String, // id de la serie, la obra, el evento, el artículo o la crítica
  vistas: { type: Number, default: 0 },
  visitantesUnicos: { type: Number, default: 0 },
  entradas: { type: Number, default: 0 }, // visitas que empiezan en esta página
  tiempoTotal: { type: Number, default: 0 }, // segundos
  tiempoMuestras: { type: Number, default: 0 },
  porFuente: contador, // google, directo, facebook, instagram, whatsapp, otras webs…
  porReferrer: contador, // dominios externos que enlazan
  porPais: contador,
  porDispositivo: contador, // movil, tablet, escritorio
  porIdioma: contador,
  porHora: contador, // '0'…'23'
  eventos: contador, // imagen_ampliada…
}, { minimize: false })

statsDiaSchema.index({ fecha: 1, ruta: 1 }, { unique: true })
statsDiaSchema.index({ tipo: 1, fecha: 1 })

statsDiaSchema.set('toJSON', {
  transform: (document, devuelto) => {
    delete devuelto._id
    delete devuelto.__v
  },
})

module.exports = model('StatsDia', statsDiaSchema)
