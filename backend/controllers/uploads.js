const crypto = require('crypto')
const uploadsRouter = require('express').Router()
const userExtractor = require('../middlewares/userExtractor')
const { cloudinary, CARPETAS } = require('../cloudinaryConfig')

// Convierte el nombre del archivo en un identificador seguro: sin extensión,
// sin tildes, en minúsculas y solo con letras, números, "-" y "_"
const limpiarNombre = (nombre) => String(nombre || '')
  .replace(/\.[^/.]+$/, '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9_-]+/g, '_')
  .replace(/^_+|_+$/g, '')
  .slice(0, 60) || 'imagen'

// Genera la firma para que el panel suba una imagen directamente a Cloudinary (#30).
// El public_id es único (nombre + sufijo aleatorio), así dos archivos con el mismo
// nombre no se pisan (#31).
uploadsRouter.post('/signature', userExtractor, (request, response) => {
  const { carpeta, nombre } = request.body || {}
  if (!CARPETAS.includes(carpeta)) {
    return response.status(400).json({ error: 'Carpeta no válida' })
  }

  const timestamp = Math.round(Date.now() / 1000)
  const publicId = `${limpiarNombre(nombre)}_${crypto.randomBytes(4).toString('hex')}`
  const parametros = { folder: carpeta, public_id: publicId, timestamp }
  const signature = cloudinary.utils.api_sign_request(parametros, process.env.CLOUDINARY_API_SECRET)

  response.json({
    ...parametros,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_NAME,
  })
})

module.exports = uploadsRouter
