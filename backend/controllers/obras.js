const obrasRouter = require('express').Router()
const Obra = require('../models/Obra')
const Serie = require('../models/Serie')
const userExtractor = require('../middlewares/userExtractor')
const { elegirCampos, sinCambios, noEncontrado } = require('../camposPermitidos')
const { esImagenPropia } = require('../cloudinaryConfig')
const deleteImage = require('./deleteImage')


obrasRouter.get('/', async (request, response, next) => {
  try {
    const obras = await Obra.find({}).populate('serieId', {
      // Populate == JOIN en SQL
      name: 1, //(muestra la informacion del array obras)
      image: 1, // Con : 1 decimos que queremos que se muestre
    })
    response.json(obras)
  } catch (err) {
    next(err)
  }
})

// Obras de una serie, buscada por su nombre. Va en /serie/:name para no chocar con /:id (#25)
obrasRouter.get('/serie/:name', async (request, response, next) => {
  try {
    const { name } = request.params

    const serie = await Serie.findOne({ name })
    if (!serie) {
      return response.status(404).json({ error: 'La serie no existe' })
    }

    const obras = await Obra.find({ serieId: serie._id }).populate('serieId', {
      // Populate == JOIN en SQL
      name: 1, //(muestra la informacion del array obras)
      image: 1, // Con : 1 decimos que queremos que se muestre
    })

    response.json(obras)
  } catch (err) {
    next(err)
  }
})

obrasRouter.get('/:id', async (request, response, next) => {
  try {
    const { id } = request.params

    const obra = await Obra.findById(id)

    obra ? response.json(obra) : response.status(404).end()
  } catch (err) {
    next(err)
  }
})

obrasRouter.put(
  '/title/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      title: obra.title,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        returnDocument: 'after',
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put('/alto/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const obra = request.body

  const newObraInfo = {
    alto: obra.alto,
  }

  try {
    const result = await Obra.findByIdAndUpdate(id, newObraInfo, { returnDocument: 'after' })
    response.json(result)
  } catch (err) {
    next(err)
  }
})

obrasRouter.put(
  '/ancho/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      ancho: obra.ancho,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        returnDocument: 'after',
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/largo/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      largo: obra.largo,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        returnDocument: 'after',
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/material/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      material: obra.material,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        returnDocument: 'after',
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

// Cambia una obra de serie manteniendo sincronizado Serie.obras (#33): la quita de la serie
// anterior y la añade a la nueva. Si la miniatura de la serie anterior era una foto de esta obra,
// pasa a otra obra de esa serie; si la serie nueva no tenía miniatura, toma la de esta obra.
const moverDeSerie = async (obra, serieAnteriorId, serieNueva) => {
  if (serieAnteriorId && String(serieAnteriorId) !== String(serieNueva._id)) {
    await Serie.updateOne({ _id: serieAnteriorId }, { $pull: { obras: obra._id } })
    const anterior = await Serie.findById(serieAnteriorId)
    if (anterior && obra.images.includes(anterior.image)) {
      const otraObra = await Obra.findOne({ serieId: serieAnteriorId, 'images.0': { $exists: true } })
      anterior.image = otraObra ? otraObra.images[0] : ''
      await anterior.save()
    }
  }
  await Serie.updateOne({ _id: serieNueva._id }, { $addToSet: { obras: obra._id } })
  if (!serieNueva.image && obra.images.length > 0) {
    await Serie.updateOne({ _id: serieNueva._id }, { image: obra.images[0] })
  }
}

// Edición unificada (#33): un objeto parcial con cualquiera de estos campos.
// Las fotos se cambian con /uploadImage/:id y /deleteImage/:id.
const CAMPOS_OBRA = ['title', 'material', 'largo', 'ancho', 'alto', 'serieId']

const actualizarObra = async (request, response, next) => {
  const { id } = request.params
  const cambios = elegirCampos(request.body, CAMPOS_OBRA)
  if (Object.keys(cambios).length === 0) return sinCambios(response, CAMPOS_OBRA)

  try {
    const actual = await Obra.findById(id)
    if (!actual) return noEncontrado(response)

    let serieNueva = null
    if ('serieId' in cambios) {
      serieNueva = await Serie.findById(cambios.serieId)
      if (!serieNueva) return response.status(400).json({ error: 'Serie no encontrada' })
    }

    const result = await Obra.findByIdAndUpdate(id, cambios, {
      returnDocument: 'after',
      runValidators: true,
    })
    if (serieNueva) await moverDeSerie(result, actual.serieId, serieNueva)

    response.json(result)
  } catch (err) {
    next(err)
  }
}

// Endpoint antiguo: hace lo mismo que PUT /:id con { serieId } (se quitará con el nuevo panel)
obrasRouter.put('/serieId/:id', userExtractor, (request, response, next) => {
  request.body = { serieId: request.body?.serieId }
  actualizarObra(request, response, next)
})

// Solo se borra de Cloudinary una imagen que ya no usa ninguna obra ni ninguna serie
const borrarSiNoSeUsa = async (imagen) => {
  const enUso = (await Obra.exists({ images: imagen })) || (await Serie.exists({ image: imagen }))
  if (!enUso) await deleteImage(imagen)
}

obrasRouter.put(
  '/deleteImage/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const { image } = request.body

    try {
      const obraActual = await Obra.findById(id)
      const imagenes = obraActual.images.filter((imagen) => imagen !== image)

      const result = await Obra.findByIdAndUpdate(id, { images: imagenes }, {
        returnDocument: 'after',
      })

      // Si la miniatura de la serie es la imagen borrada,
      // se sustituye por la primera que le queda a la obra
      const serie = await Serie.findOne({ image })
      if (serie !== null) {
        serie.image = imagenes[0]
        await serie.save()
      }

      await borrarSiNoSeUsa(image)

      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

// El panel sube la imagen a Cloudinary y envía su URL (#30)
obrasRouter.put(
  '/uploadImage/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const { image } = request.body

    if (!esImagenPropia(image)) {
      return response.status(400).json({ error: 'Imagen no válida' })
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, { $push: { images: image } }, {
        returnDocument: 'after',
      })

      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put('/:id', userExtractor, actualizarObra)

obrasRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params

  try {
    const obra = await Obra.findByIdAndDelete(id)

    // La obra deja de estar en Serie.obras (#33)
    if (obra) await Serie.updateMany({ obras: obra._id }, { $pull: { obras: obra._id } })

    for (const imagen of obra?.images ?? []) {
      // Si la miniatura de la serie es una imagen de la obra borrada,
      // se sustituye por la primera de otra obra de esa serie
      const serie = await Serie.findOne({ image: imagen })
      if (serie !== null) {
        const otraObra = await Obra.findOne({ serieId: serie.id, 'images.0': { $exists: true } })
        serie.image = otraObra ? otraObra.images[0] : ''
        await serie.save()
      }

      await borrarSiNoSeUsa(imagen)
    }

    response.status(204).end()
  } catch (err) {
    next(err)
  }
})

obrasRouter.post('/', userExtractor, async (req, res, next) => {
  try {
    const { title, material, largo, ancho, alto, images, serieId } = req.body

    // // Si solo llega una imagen, estará como string; si llegan varias, será array
    // const images = Array.isArray(req.body["images[]"])
    //   ? req.body["images[]"]
    //   : [req.body["images[]"]];

    if (!serieId) {
      return res.status(400).json({ error: 'serieId es obligatorio' })
    }

    if (!Array.isArray(images) || !images.every(esImagenPropia)) {
      return res.status(400).json({ error: 'Imágenes no válidas' })
    }

    const serie = await Serie.findById(serieId)

    if (!serie) {
      return res.status(400).json({ error: 'Serie no encontrada' })
    }

    const newObra = new Obra({
      title,
      images,
      material,
      largo,
      ancho,
      alto,
      serieId: serie._id,
    })

    const savedObra = await newObra.save()

    serie.obras = serie.obras.concat(savedObra._id)
    await serie.save()

    res.json(savedObra)
  } catch (err) {
    next(err)
  }
})

module.exports = obrasRouter
