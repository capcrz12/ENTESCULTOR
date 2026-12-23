// Pone su dirección (slug) a las obras (#42), eventos, artículos y críticas (#83) que no la tienen:
// «Gótico III» → «gotico-iii».
//
// No es urgente ni corta la web: sin slug, la página de cada uno usa su id y, cuando lo tenga,
// los enlaces con el id llevan a la dirección nueva. Se puede ejecutar varias veces.
//
// Uso, desde backend/ y con MONGO_DB_URI en el .env:
//   node scripts/ponerSlugs.js            → solo informa de lo que haría
//   node scripts/ponerSlugs.js --aplicar  → guarda los slugs
require('dotenv').config()
const mongoose = require('mongoose')
const MODELOS = ['Obra', 'Evento', 'Articulo', 'Critica'].map((nombre) => require(`../models/${nombre}`))
const { slugBase, primeroLibre } = require('../slug')

const aplicar = process.argv.includes('--aplicar')

const main = async () => {
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })

  let pendientes = 0
  for (const Modelo of MODELOS) {
    // Por orden de creación: la primera «Torso» se queda «torso», y la siguiente, «torso-2»
    const todos = await Modelo.find({}, { title: 1, autor: 1, slug: 1 }).sort({ _id: 1 })
    const usados = new Set(todos.map(({ slug }) => slug).filter(Boolean))
    const sinSlug = todos.filter(({ slug }) => !slug)
    for (const documento of sinSlug) {
      const slug = primeroLibre(slugBase(documento), usados)
      usados.add(slug)
      console.log(`  ${documento.title ?? documento.autor} → ${slug}`)
      if (aplicar) await Modelo.updateOne({ _id: documento._id, slug: { $exists: false } }, { slug })
    }
    console.log(`${Modelo.modelName}: ${sinSlug.length} de ${todos.length} sin slug.`)
    pendientes += sinSlug.length
  }

  if (!pendientes) return
  console.log(aplicar ? 'Hecho.' : 'Prueba en seco: vuelve a ejecutarlo con --aplicar para guardarlos.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
