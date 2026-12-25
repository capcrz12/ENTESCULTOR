// Carga el texto del autor sobre su trabajo y dos fotos del taller (#54). Los dos vienen de su blog
// (entescultor.blogspot.com): el texto es «El por qué de trabajar en escultura» (agosto de 2022), con las
// erratas corregidas y separado en párrafos, y las fotos, de la visita de Antonio López (22/05/2012).
//
// Se puede ejecutar varias veces: no toca el texto si ya hay uno, ni las fotos si ya hay alguna del taller.
//
// Uso, desde backend/ y con MONGO_DB_URI y CLOUDINARY_* en el .env:
//   node scripts/cargarTrabajo.js            → solo informa de lo que haría
//   node scripts/cargarTrabajo.js --aplicar  → sube las fotos y lo guarda
require('dotenv').config()
const mongoose = require('mongoose')
const Autor = require('../models/Autor')
const { cloudinary } = require('../cloudinaryConfig')

const aplicar = process.argv.includes('--aplicar')

const TITULO = 'El porqué de trabajar en escultura'

const TEXTO = `Siempre he pensado que la búsqueda artística supone para una persona un reto constante en el que hay que ligar cuestiones conceptuales y técnicas.

Esto implica tener una especial sensibilidad ante los acontecimientos que nos rodean y nuestras vivencias personales, así como un bagaje cultural en el que hay que tener en cuenta lo que se ha realizado anteriormente, para que en un esfuerzo increíble de no caer en la tentación de la copia, intentar innovar creando un lenguaje propio con un código. Y esperar por parte del espectador que dicho mensaje llegue, cale y produzca en él una satisfacción o reflexión estética.

El dominio del espacio con materiales requiere por otro lado un dominio de la técnica que implica un conocimiento del oficio. En el caso de la escultura, esto puede convertirse en un abanico de posibilidades increíbles: así se domina el hierro, la piedra, la madera, la cera, el barro, etc.

Las propias características del material elegido ya implican una trayectoria de la propia obra: el material habla con el escultor, transmitiéndole nuevas ideas a través de la forma que pueden provocar cambios significativos en la idea primigenia.

No siempre es fácil intentar comunicarte con los demás a través de las formas, no siempre se consigue y al final quizás el mensaje no llegue. Sin embargo, al presentaros aquí mi obra os expreso la enorme satisfacción que me produce el realizarla.

«Nada es más útil al hombre que aquellas artes que no tienen ninguna utilidad.» Ovidio`

const BLOG = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl'
const FOTOS = [
  { nombre: 'taller_1', url: `${BLOG}/AVvXsEhvLZzsak0AqeBvzjJANunaLvcFgvqKv7GsW4-HauSMEMB8Azd1tr8hRHfpQtzcxCXElOM2iOAzt7L-hoyB2H75C7D6E9eDO1HWK_URl_7IcSuvxaew2QFOOIQjwcXF3tgW2MuNBtNE6Ks/s1600/DSC_0254.JPG` },
  { nombre: 'taller_2', url: `${BLOG}/AVvXsEg20g9-RFXyp4qP7dSV-62qFoHAiiqaX4jRz7cR4tN4YhwP3dE5nB7Aa4x9wi0Rd7_PCFomF6GyicMCe4T4fKFWt-lUhRrb3iGIxoHwEEEweOvn7AjEVXT5yVkS7qzlcc3Kg1kLfdTsCMQ/s1600/DSC_0256.JPG` },
]

const main = async () => {
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })
  const autor = await Autor.findOne()
  const cambios = {}

  if (autor.textoTrabajo) console.log('Texto: ya hay uno, se queda así')
  else {
    Object.assign(cambios, { tituloTrabajo: TITULO, textoTrabajo: TEXTO })
    console.log(`Texto: «${TITULO}» (${TEXTO.length} caracteres)`)
  }

  if (autor.images.length > 1) console.log(`Fotos: ya hay ${autor.images.length - 1} del taller, se quedan así`)
  else if (!autor.images.length) console.log('Fotos: falta el retrato, que tiene que ser la primera')
  else {
    console.log(`Fotos: ${FOTOS.length} del taller, detrás del retrato (${autor.images[0]})`)
    const urls = []
    // Con un nombre fijo, si se corta y se repite, no quedan copias sueltas en Cloudinary
    for (const { nombre, url } of aplicar ? FOTOS : []) {
      const { secure_url: subida } = await cloudinary.uploader.upload(url, { folder: 'autor', public_id: nombre })
      console.log(`  subida: ${subida}`)
      urls.push(subida)
    }
    cambios.images = [autor.images[0], ...urls]
  }

  if (!Object.keys(cambios).length) return
  if (aplicar) await Autor.updateOne({ _id: autor._id }, cambios, { runValidators: true })
  console.log(aplicar ? 'Hecho.' : 'Prueba en seco: vuelve a ejecutarlo con --aplicar para guardarlo.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
