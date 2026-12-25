// Carga la trayectoria del autor (#54): crea los hitos y marca los eventos y artículos que salen en ella.
// A algunos eventos les pone un título más claro y el día en que fueron, en vez del día en que se publicaron.
//
// Se puede ejecutar varias veces: no repite un hito con el mismo título y año, y solo cambia el título o la
// fecha de un evento si siguen como estaban (`antes`).
//
// Uso, desde backend/ y con MONGO_DB_URI en el .env:
//   node scripts/cargarTrayectoria.js            → solo informa de lo que haría
//   node scripts/cargarTrayectoria.js --aplicar  → lo guarda
require('dotenv').config()
const mongoose = require('mongoose')
const Articulo = require('../models/Articulo')
const Evento = require('../models/Evento')
const Hito = require('../models/Hito')

const aplicar = process.argv.includes('--aplicar')

const HITOS = [
  { title: 'Se jubila como profesor de dibujo', anioInicio: 2023, descripcion: 'Daba clase en un instituto de Enseñanza Secundaria.' },
  { title: 'Libro «La materia y la conciencia. Esculturas 1988–2012»', anioInicio: 2012, descripcion: 'Catálogo de su obra, de Juan Manuel Martín Robles.' },
  { title: 'ART-Almanzora', anioInicio: 2006, anioFin: 2007, descripcion: 'Colectiva de artistas de la provincia, organizada por la Diputación de Almería.' },
  { title: 'Director y jurado del II Premio Nacional de Escultura en Mármol, Macael', anioInicio: 2005, descripcion: 'El premio se celebró del 11 al 21 de julio en el taller de mármol del IES Juan Rubio.' },
  { title: 'Director del I Premio de Escultura en Mármol, Macael', anioInicio: 2004, descripcion: 'Las obras de los participantes pasaron al mobiliario urbano de Macael.' },
  { title: 'Se instala en Macael', anioInicio: 1996 },
  { title: 'Dirige certámenes para escultores noveles en Macael', anioInicio: 1993, anioFin: 2006 },
  { title: 'Exposición individual, Galería de Arte Sureste, Granada', anioInicio: 1993 },
  { title: 'Exposición colectiva, Galería de Arte Sureste, Granada', anioInicio: 1992 },
  { title: 'I Congreso Nacional de Dibujo del Natural, Granada', anioInicio: 1990 },
  { title: 'Jornadas de Pintura, Diseño y Escultura, Macael', anioInicio: 1989, anioFin: 1991, descripcion: 'Las inicia y expone en sus tres ediciones.' },
  { title: 'I Congreso Nacional de Investigación en las Bellas Artes, Madrid', anioInicio: 1988 },
  { title: 'Exposición colectiva en el museo de Aracena, Huelva', anioInicio: 1988 },
  { title: 'I Congreso Internacional de Enseñanza en Bellas Artes, Sevilla', anioInicio: 1987, descripcion: 'Obra seleccionada por la Real Academia de Bellas Artes de Santa Isabel de Hungría.' },
  { title: 'Estudia Bellas Artes en la Universidad de Sevilla', anioInicio: 1983, anioFin: 1987 },
  { title: 'Nace en Granada', anioInicio: 1961, descripcion: 'En una familia de artesanos del empedrado artístico.' },
]

// Cada campo: [antes, después]. Sin campos, solo se marca.
const EVENTOS = [
  { id: '685e6fed2fe79e4d70d112c3' }, // 50 Y Arte
  { id: '64e4c172837f543dd80bafd2', title: ['Exposicion "Fragmentos". Casa de las Tejerinas, Estepona', 'Exposición «Fragmentos», Casa de las Tejerinas, Estepona'], fecha: ['10/08/2021', '30/07/2021'] },
  { id: '64e4c9680904e8c122de05d2', title: ['Exposicion Colectiva Ciudad de Melilla', '«Silentia», finalista en el XIX Certamen Nacional Ciudad de Melilla'] },
  { id: '678256254fa3991248f13c3a', title: ['Inauguración exposición "Cinco Pilares" Museo Casa Ibañez', 'Exposición «Cinco Pilares», Museo Ibáñez, Olula del Río'], fecha: ['12/06/2018', '08/06/2018'] },
  { id: '678254ea762a2e1d2e257824', title: ['Fotografía en Serón, Almeria "Memoria del Aire Sólido"', 'Colectiva «Memoria del Aire Sólido», Serón'], fecha: ['14/06/2018', '01/06/2018'] },
  { id: '678257cbe3a48833ef48d912', title: ['Inauguración exposición "Cinco Pilares" Museo de Almería', 'Exposición «Cinco Pilares», Museo de Arte de Almería'], fecha: ['06/05/2018', '03/05/2018'] },
  { id: '6782588fa0fb80f0e77a5d33', title: ['Exposición de "Minotauro, historia de un ciclo"', 'Exposición «Minotauro, historia de un ciclo», Macael'], fecha: ['29/03/2015', '24/02/2015'] },
  { id: '678259cfa29cba22aeeb101b', title: ['Imágenes de Santa Clara y San Francisco', 'Imágenes de Santa Clara y San Francisco, convento de San Antón, Granada'] },
  { id: '67825a2ca29cba22aeeb101f', title: ['Exposición de escultura "Agua y viento"', 'Exposición «Agua y viento», Purchena'], fecha: ['01/08/2013', '02/08/2013'] },
  { id: '67825b4aa29cba22aeeb1021', title: ['Exposición "La materia y la conciencia"', 'Exposición «La materia y la conciencia», Diputación de Almería'], fecha: ['11/04/2013', '16/04/2013'] },
  { id: '6783964413520ce4fb28ff76', title: ['Visita de Antonio López al taller de Indalecio Pérez Entrena', 'Visita de Antonio López y Andrés García Ibáñez al taller'] },
  { id: '67825bbb36502f3771fb0de9', title: ['Obra ERIS seleccionada', '«Eris», seleccionada en el II Concurso Internacional de Escultura AguaGranada'] },
  { id: '67825bd836502f3771fb0deb', title: ['Presentación de la obra "Olvido"', 'Presentación de «Olvido», Fundación Cajamar, Almería'] },
  { id: '67825bf136502f3771fb0ded', title: ['Obra NEXO seleccionada', '«Nexo», seleccionada en el I Concurso de Escultura AguaGranada'] },
]

// Un artículo conserva su titular y su fecha, que son los de la prensa
const ARTICULOS = [
  { id: '64e38ee137c414aab38a192c' }, // El Museo Ibáñez incorpora «Gótico I» (2013)
  { id: '678393c03ca8986878d6cca8' }, // Inauguración de la antológica en la Casa Ibáñez (2013)
]

const crearHitos = async () => {
  let nuevos = 0
  for (const datos of HITOS) {
    const { title, anioInicio, anioFin } = datos
    if (await Hito.exists({ title, anioInicio })) continue
    nuevos++
    console.log(`  ${anioInicio}${anioFin ? `–${anioFin}` : ''}  ${title}`)
    const hito = new Hito(datos)
    await (aplicar ? hito.save() : hito.validate())
  }
  console.log(`Hitos: ${nuevos} de ${HITOS.length} por crear.\n`)
  return nuevos
}

const marcar = async (Modelo, lista) => {
  let pendientes = 0
  for (const { id, ...campos } of lista) {
    const actual = await Modelo.findById(id)
    if (!actual) {
      console.log(`  ${id}: ya no existe`)
      continue
    }
    const cambios = actual.enTrayectoria ? {} : { enTrayectoria: true }
    for (const [campo, [antes, despues]] of Object.entries(campos)) {
      if (actual[campo] === antes) cambios[campo] = despues
      else if (actual[campo] !== despues) console.log(`  «${actual[campo]}» (${campo}): lo ha cambiado alguien, se queda así`)
    }
    if (!Object.keys(cambios).length) continue
    pendientes++
    console.log(`  ${actual.fecha}  ${actual.title.trim()}`)
    if (cambios.title) console.log(`      título → ${cambios.title}`)
    if (cambios.fecha) console.log(`      fecha  → ${cambios.fecha}`)
    if (aplicar) await Modelo.updateOne({ _id: id }, cambios, { runValidators: true })
  }
  console.log(`${Modelo.modelName}: ${pendientes} de ${lista.length} por marcar o corregir.\n`)
  return pendientes
}

const main = async () => {
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })
  const total = await crearHitos() + await marcar(Evento, EVENTOS) + await marcar(Articulo, ARTICULOS)
  if (total) console.log(aplicar ? 'Hecho.' : 'Prueba en seco: vuelve a ejecutarlo con --aplicar para guardarlo.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
