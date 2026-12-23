// Pasa a la base de datos las 17 obras de la portada que estaban escritas en el código (#134).
//
// Hay que ejecutarlo ANTES de publicar la sección «Portada» del panel: hasta entonces, la web nueva solo
// enseñaría el dibujo. A la web anterior no le afecta. Solo toca las obras que nunca han tenido portada
// en la base de datos, así que se puede repetir sin deshacer lo que se haya cambiado en el panel.
//
// Uso, desde backend/ y con MONGO_DB_URI en el .env:
//   node scripts/ponerPortada.js            → solo informa de lo que haría
//   node scripts/ponerPortada.js --aplicar  → lo guarda
require('dotenv').config()
const mongoose = require('mongoose')
const Obra = require('../models/Obra')
require('../models/Serie')
const { valeParaPortada } = require('../relacionObras')

const aplicar = process.argv.includes('--aplicar')

const NUBE = 'https://res.cloudinary.com/dpbplocvq/image/upload'

const FOTOS = [
  { id: '6764155b60d6b941d62cb444', foto: 'v1734611952/obras/doliente_zoom.jpg', recorte: [0, 357, 1192] }, // Doliente
  { id: '6835d83f0c52fa72ad476491', foto: 'v1746719815/series/detalle1.jpg', recorte: [153, 130, 2611] }, // Ícaro (portada de Mitos)
  { id: '676414a2403f76e15e0765c8', foto: 'v1734612129/obras/desastrei_zoom.jpg', recorte: [107, 100, 1031] }, // Desastre I
  { id: '676414e160d6b941d62cb435', foto: 'v1734612192/obras/desastreii_zoom.jpg', recorte: [120, 252, 960] }, // Desastre II
  { id: '6764152760d6b941d62cb43d', foto: 'v1734611995/obras/desastreiv_zoom.jpg', recorte: [95, 491, 1031] }, // Desastre IV
  { id: '698ef9c13c8d42a61ab08335', foto: 'v1770977723/obras/DSC_0240.JPG.jpg', recorte: [215, 202, 2265] }, // Leda
  { id: '676449bb3d3e31c5740a4767', foto: 'v1734625721/obras/mujer1_zoom.jpg', recorte: [130, 216, 1202] }, // Mujer y Entorno I
  { id: '6782470161e720f0a134244c', foto: 'v1736591104/obras/caballo_1_zoom.jpg', recorte: [0, 252, 1200] }, // Caballo de guerra I
  { id: '6782472b61e720f0a1342450', foto: 'v1736591146/obras/caballo_2_zoom.jpg', recorte: [0, 144, 1140] }, // Caballo de guerra II
  { id: '678247c461e720f0a1342466', foto: 'v1734630939/obras/st_zoom.jpg', recorte: [0, 0, 1199] }, // Sin título (Sensual)
  { id: '67644ad31059f20ce9bb379b', foto: 'v1734626002/obras/madreii_zoom.jpg', recorte: [72, 180, 1080] }, // Madre
  { id: '6ad6494ac90ba3f1619d1943', foto: 'v1792428361/obras/n3.jpg.jpg', recorte: [458, 0, 2292] }, // Trauma
  { id: '676317410f94faabe1ce0d7c', foto: 'v1734547264/obras/psique1_zoom.jpg', recorte: [118, 144, 970] }, // Psique
  { id: '6776ceb36e4f95873f79fd1b', foto: 'v1735839410/obras/este_zoom.jpg', recorte: [0, 108, 1200] }, // Caras del viento
  { id: '6764498e3d3e31c5740a4763', foto: 'v1734625678/obras/civitas_zoom.jpg', recorte: [249, 252, 1027] }, // Civitas
  { id: '67641480403f76e15e0765c4', foto: 'v1734612095/obras/batallador_zoom.jpg', recorte: [71, 0, 1079] }, // Batallador
  { id: '67644a0f3d3e31c5740a476f', foto: 'v1734625806/obras/silentia_zoom.jpg', recorte: [194, 180, 844] }, // Silentia
].map((opcion) => ({ ...opcion, foto: `${NUBE}/${opcion.foto}` }))

const main = async () => {
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })

  let pendientes = 0
  for (const { id, foto, recorte } of FOTOS) {
    const obra = await Obra.findById(id).populate('serieId', { name: 1, image: 1 })
    if (!obra) console.log(`  ${id}: ya no existe`)
    else if (obra.portada !== undefined) console.log(`  ${obra.title}: ya estaba`)
    else if (!valeParaPortada(foto, obra.images, obra.serieId)) console.log(`  ${obra.title}: no tiene serie o ya no tiene esa foto`)
    else {
      pendientes++
      console.log(`  ${obra.title} → en la portada`)
      if (aplicar) await Obra.updateOne({ _id: id, portada: { $exists: false } }, { portada: { foto, recorte } }, { runValidators: true })
    }
  }

  console.log(`${pendientes} de ${FOTOS.length} por poner.`)
  if (pendientes) console.log(aplicar ? 'Hecho.' : 'Prueba en seco: vuelve a ejecutarlo con --aplicar para guardarlas.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
