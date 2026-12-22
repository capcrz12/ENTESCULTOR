// Migra el índice único de email de los usuarios a uno sparse (#97).
//
// MongoDB no cambia un índice que ya existe: el antiguo email_1 trata la falta de email como null
// y solo deja haber un usuario sin email. Este script lo sustituye por el del modelo.
//
// Uso, desde backend/ y con MONGO_DB_URI en el .env:
//   node scripts/migrarIndiceEmail.js            → solo informa de lo que haría
//   node scripts/migrarIndiceEmail.js --aplicar  → borra email_1 y crea el nuevo
require('dotenv').config()
const mongoose = require('mongoose')

const aplicar = process.argv.includes('--aplicar')

// Sin autoIndex: si no, mongoose intenta crear el índice nuevo al conectar y choca con el antiguo
mongoose.set('autoIndex', false)
const Usuario = require('../models/Usuario')

const main = async () => {
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })

  const indices = await Usuario.collection.indexes()
  const actual = indices.find((indice) => indice.name === 'email_1')
  console.log('Índice email_1 actual:', actual ? JSON.stringify({ unique: actual.unique, sparse: actual.sparse || false }) : 'no existe')

  const cambios = await Usuario.diffIndexes()
  if (!cambios.toDrop.length && !cambios.toCreate.length) {
    console.log('Los índices ya coinciden con el modelo: no hay nada que hacer.')
    return
  }
  console.log('Índices que se borrarán:', cambios.toDrop.join(', ') || 'ninguno')
  console.log('Índices que se crearán:', JSON.stringify(cambios.toCreate))

  // El índice nuevo sigue siendo único: con emails repetidos no se podría crear
  const repetidos = await Usuario.aggregate([
    { $match: { email: { $exists: true } } },
    { $group: { _id: '$email', usuarios: { $push: '$nombreUsuario' }, total: { $sum: 1 } } },
    { $match: { total: { $gt: 1 } } }
  ])
  if (repetidos.length) {
    console.log('Hay emails repetidos; corrígelos antes de migrar:')
    for (const r of repetidos) console.log(`  ${r._id === null ? '(null)' : r._id}: ${r.usuarios.join(', ')}`)
    process.exitCode = 1
    return
  }

  const sinEmail = await Usuario.countDocuments({ email: { $exists: false } })
  console.log(`Usuarios sin email: ${sinEmail}`)

  if (!aplicar) {
    console.log('Prueba en seco: vuelve a ejecutarlo con --aplicar para hacer el cambio.')
    return
  }
  await Usuario.syncIndexes()
  const nuevo = (await Usuario.collection.indexes()).find((indice) => indice.name === 'email_1')
  console.log('Hecho. Índice email_1:', JSON.stringify({ unique: nuevo.unique, sparse: nuevo.sparse || false }))
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
