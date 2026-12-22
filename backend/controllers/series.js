const seriesRouter = require('express').Router()
const Serie = require('../models/Serie')
const userExtractor = require('../middlewares/userExtractor')
const Obra = require('../models/Obra')
const { elegirCampos, sinCambios, noEncontrado, fotosNoValidas } = require('../camposPermitidos')
const { borrarSiNoSeUsa, meterEnSerie, eliminarObra } = require('../relacionObras')
const { esImagenPropia } = require('../cloudinaryConfig')


seriesRouter.get('/', async (request, response, next) => {
  try {
    const series = await Serie.find({}).populate('obras', {
      // Populate == JOIN en SQL
      title: 1, //(muestra la informacion del array obras)
      images: 1, // Con : 1 decimos que queremos que se muestre
      material: 1, // Por defecto muestra todos los atributos
      largo: 1, // En este caso no mostramos el propio id de serie
      ancho: 1, // (ya lo tenemos en serieId)
      alto: 1,
    })

    // Ordenamos alfabéticamente según el atributo 'title'
    const sortedSeries = series.sort((a, b) => {
      const nameA = a.name?.toLowerCase() || '' // Convertimos a minúsculas para comparar
      const nameB = b.name?.toLowerCase() || ''
      return nameA.localeCompare(nameB) // Comparación alfabética
    })

    response.json(sortedSeries)
  } catch (err) {
    next(err)
  }
})

// El panel sube la imagen a Cloudinary y envía su URL (#30)
seriesRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const serie = request.body

    // Sin imagen, la miniatura será la portada de la primera obra que se añada
    if (serie.image && !esImagenPropia(serie.image)) {
      return response.status(400).json({ error: 'Imagen no válida' })
    }

    const newSerie = new Serie({
      name: serie.name,
      image: serie.image || '',
      descripcion: serie.descripcion,
    })

    const savedSerie = await newSerie.save()
    response.json(savedSerie)
  } catch (err) {
    next(err)
  }
})

seriesRouter.put(
  '/title/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const serie = request.body

    const newSerieInfo = {
      name: serie.name,
    }

    try {
      const result = await Serie.findByIdAndUpdate(id, newSerieInfo, {
        returnDocument: 'after',
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

seriesRouter.put(
  '/image/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const serie = request.body

    const newSerieInfo = {
      image: serie.image,
    }

    try {
      const result = await Serie.findByIdAndUpdate(id, newSerieInfo, {
        returnDocument: 'after',
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

// Edición unificada (#33): un objeto parcial con cualquiera de estos campos.
// `image` es la miniatura: una foto de sus obras. La anterior no se borra de Cloudinary.
const CAMPOS_SERIE = ['name', 'image', 'descripcion']

seriesRouter.put('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const cambios = elegirCampos(request.body, CAMPOS_SERIE)
  if (Object.keys(cambios).length === 0) return sinCambios(response, CAMPOS_SERIE)

  try {
    const actual = await Serie.findById(id)
    if (!actual) return noEncontrado(response)
    if ('image' in cambios && fotosNoValidas([cambios.image], [actual.image])) {
      return response.status(400).json({ error: 'Imagen no válida' })
    }

    response.json(await Serie.findByIdAndUpdate(id, cambios, { returnDocument: 'after', runValidators: true }))
  } catch (err) {
    next(err)
  }
})

// Eliminar una serie no deja obras sin serie (#38). Si las tiene, hay que decir qué hacer con ellas:
// ?moverA=<id de otra serie> o ?obras=eliminar
seriesRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const { moverA, obras: accion } = request.query

  try {
    const serie = await Serie.findById(id)
    if (!serie) return response.status(204).end()

    const obras = await Obra.find({ serieId: id })
    if (obras.length > 0 && moverA) {
      const destino = moverA === id ? null : await Serie.findById(String(moverA))
      if (!destino) return response.status(400).json({ error: 'La serie de destino no existe' })
      for (const obra of obras) {
        await Obra.updateOne({ _id: obra._id }, { serieId: destino._id })
        await meterEnSerie(obra, destino._id)
      }
    } else if (obras.length > 0 && accion === 'eliminar') {
      for (const obra of obras) await eliminarObra(obra._id)
    } else if (obras.length > 0) {
      return response.status(409).json({ error: 'La serie tiene obras: elige si moverlas a otra serie o eliminarlas' })
    }

    const { image } = await Serie.findByIdAndDelete(id)
    if (image) await borrarSiNoSeUsa(image)
    response.status(204).end()
  } catch (err) {
    next(err)
  }
})

module.exports = seriesRouter
