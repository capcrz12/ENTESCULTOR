const { cloudinary, publicIdDeUrl } = require('../cloudinaryConfig')

// Borra de Cloudinary la imagen de una URL. No lanza errores: si falla, lo registra
// y la petición sigue adelante (la imagen ya no está referenciada en la base de datos).
module.exports = async (url) => {
  const publicId = publicIdDeUrl(url)
  if (!publicId) {
    console.error(`No se puede borrar la imagen: URL no reconocida (${url})`)
    return
  }
  try {
    const { result } = await cloudinary.uploader.destroy(publicId, { invalidate: true })
    if (result === 'ok') console.log(`Imagen borrada de Cloudinary: ${publicId}`)
    else console.warn(`Cloudinary no ha borrado ${publicId}: ${result}`)
  } catch (error) {
    console.error(`Hubo un error intentando borrar ${publicId}: ${error.message}`)
  }
}
