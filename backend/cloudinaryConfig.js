const cloudinary = require('cloudinary').v2

// Configurar Cloudinary. Las imágenes las sube el panel directamente a Cloudinary
// con una firma que genera el backend (controllers/uploads.js, #30).
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

// Carpetas de Cloudinary a las que el panel puede subir imágenes
const CARPETAS = ['obras', 'series', 'articulos', 'eventos', 'autor', 'criticas', 'trayectoria']

// Prefijo que tienen todas las URLs de nuestras imágenes
const prefijoImagenes = () => `https://res.cloudinary.com/${process.env.CLOUDINARY_NAME}/image/upload/`

// Comprueba que una URL es de una imagen de nuestra cuenta de Cloudinary
const esImagenPropia = (url) => typeof url === 'string' && url.startsWith(prefijoImagenes())

// Obtiene el public_id de una URL de Cloudinary:
// https://res.cloudinary.com/<cloud>/image/upload/[transformaciones/][v123/]carpeta/nombre.jpg → carpeta/nombre
const publicIdDeUrl = (url) => {
  if (typeof url !== 'string') return null
  const marca = '/image/upload/'
  const posicion = url.indexOf(marca)
  if (posicion === -1) return null
  const segmentos = url.slice(posicion + marca.length).split('?')[0].split('/')
  // Lo que va tras la versión (v123) es el public_id; sin versión, se saltan los segmentos
  // iniciales de transformaciones (como "c_limit,w_800" o "f_auto")
  const version = segmentos.findIndex((segmento) => /^v\d+$/.test(segmento))
  let inicio = version + 1
  if (version === -1) {
    inicio = 0
    while (inicio < segmentos.length - 1 && /^[a-z]{1,3}_[^,]+(,[a-z]{1,3}_[^,]+)*$/.test(segmentos[inicio])) inicio++
  }
  const ruta = segmentos.slice(inicio).join('/')
  return decodeURIComponent(ruta.replace(/\.[^/.]+$/, '')) || null
}

module.exports = {
  cloudinary,
  CARPETAS,
  esImagenPropia,
  publicIdDeUrl,
}
