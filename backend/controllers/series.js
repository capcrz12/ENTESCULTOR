const seriesRouter = require('express').Router()
const Serie = require('../models/Serie')
const userExtractor = require('../middlewares/userExtractor')
const { actualizarConCampos } = require('../camposPermitidos')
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

    if (!esImagenPropia(serie.image)) {
      return response.status(400).json({ error: 'Imagen no válida' })
    }

    const newSerie = new Serie({
      name: serie.name,
      image: serie.image,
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
// Las imágenes se cambian con sus propios endpoints.
seriesRouter.put('/:id', userExtractor, actualizarConCampos(Serie, ['name']))

seriesRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params

  try {
    await Serie.findByIdAndDelete(id)
    response.status(204).end()
  } catch (err) {
    next(err)
  }
})

module.exports = seriesRouter
