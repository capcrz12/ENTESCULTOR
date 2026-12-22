// Pone su dirección (slug) a las obras que no la tienen (#42): «Gótico III» → «gotico-iii».
//
// No es urgente ni corta la web: sin slug, la página de una obra usa su id y, cuando lo tenga,
// los enlaces con el id llevan a la dirección nueva. Se puede ejecutar varias veces.
//
// Uso, desde backend/ y con MONGO_DB_URI en el .env:
//   node scripts/ponerSlugs.js            → solo informa de lo que haría
//   node scripts/ponerSlugs.js --aplicar  → guarda los slugs
require('dotenv').config()
const mongoose = require('mongoose')
const Obra = require('../models/Obra')
const { aSlug, primeroLibre } = require('../slug')

const aplicar = process.argv.includes('--aplicar')

const main = async () => {
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })

  // Por orden de creación: la primera «Torso» se queda «torso», y la siguiente, «torso-2»
  const obras = await Obra.find({}, { title: 1, slug: 1 }).sort({ _id: 1 })
  const usados = new Set(obras.map(({ slug }) => slug).filter(Boolean))
  const pendientes = obras.filter(({ slug }) => !slug)
  for (const { _id, title } of pendientes) {
    const slug = primeroLibre(aSlug(title), usados)
    usados.add(slug)
    console.log(`${title} → ${slug}`)
    if (aplicar) await Obra.updateOne({ _id, slug: { $exists: false } }, { slug })
  }

  console.log(`${pendientes.length} de ${obras.length} obras sin slug.`)
  if (!pendientes.length) return
  console.log(aplicar ? 'Hecho.' : 'Prueba en seco: vuelve a ejecutarlo con --aplicar para guardarlos.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
