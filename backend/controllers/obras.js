const obrasRouter = require('express').Router()
const { isValidObjectId } = require('mongoose')
const Obra = require('../models/Obra')
const Serie = require('../models/Serie')
const userExtractor = require('../middlewares/userExtractor')
const { elegirCampos, sinCambios, noEncontrado, fotosNoValidas } = require('../camposPermitidos')
const { esImagenPropia } = require('../cloudinaryConfig')
const { guardarConSlug } = require('../slug')
const { borrarSiNoSeUsa, sacarDeSerie, meterEnSerie, retirarFotos, eliminarObra, valeParaPortada } = require('../relacionObras')


obrasRouter.get('/', async (request, response, next) => {
  try {
    const obras = await Obra.find({}).populate('serieId', {
      // Populate == JOIN en SQL
      name: 1, //(muestra la informacion del array obras)
      image: 1, // Con : 1 decimos que queremos que se muestre
      updatedAt: 1, // para el sitemap (#50)
    })
    response.json(obras)
  } catch (err) {
    next(err)
  }
})

// Las obras que salen en la portada de la web (#134), con la foto y el recorte de cada una. Las que han
// perdido esa foto o su serie se quedan fuera. Va antes de /:id para no chocar.
obrasRouter.get('/portada', async (request, response, next) => {
  try {
    const obras = await Obra.find({ 'portada.foto': { $exists: true } }).populate('serieId', { name: 1, image: 1 })
    response.json(obras
      .filter((obra) => valeParaPortada(obra.portada.foto, obra.images, obra.serieId))
      .map(({ id, title, slug, material, portada, serieId }) => ({ id, title, slug, material, portada, serie: serieId.name })))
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
      descripcion: 1, // la de la serie, para su página (#125)
    })

    response.json(obras)
  } catch (err) {
    next(err)
  }
})

// Una obra por su dirección (#42). También vale su id, por si aún no tiene slug.
obrasRouter.get('/slug/:slug', async (request, response, next) => {
  try {
    const { slug } = request.params
    const conSerie = (consulta) => consulta.populate('serieId', { name: 1, image: 1 })

    const obra = await conSerie(Obra.findOne({ slug })) ||
      (isValidObjectId(slug) ? await conSerie(Obra.findById(slug)) : null)

    obra ? response.json(obra) : response.status(404).json({ error: 'La obra no existe' })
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

// Los dos años de ejecución tienen que ir en orden (#82). Se comprueba aquí y no en el esquema
// porque al editar puede llegar solo uno de los dos
const errorPeriodo = ({ anioInicio, anioFin }) => {
  if (anioFin == null || anioFin === '') return null
  if (anioInicio == null || anioInicio === '') return 'Falta el año en que se empezó la obra'
  return Number(anioFin) < Number(anioInicio) ? 'El año de fin no puede ser anterior al de inicio' : null
}

// Edición unificada (#33): un objeto parcial con cualquiera de estos campos.
// - serieId: null deja la obra sin serie (no se ve en la web).
// - images: la lista completa en su orden, con la portada primero. Las que falten se borran.
// - portada: { foto, recorte, movil? } para que salga en la portada de la web (#134), o null para que no salga.
const CAMPOS_OBRA = ['title', 'material', 'largo', 'ancho', 'alto', 'descripcion', 'anioInicio', 'anioFin', 'serieId', 'images', 'portada']

const actualizarObra = async (request, response, next) => {
  const { id } = request.params
  const cambios = elegirCampos(request.body, CAMPOS_OBRA)
  if (Object.keys(cambios).length === 0) return sinCambios(response, CAMPOS_OBRA)

  try {
    const actual = await Obra.findById(id)
    if (!actual) return noEncontrado(response)

    const errorAnios = ('anioInicio' in cambios || 'anioFin' in cambios) &&
      errorPeriodo({ anioInicio: actual.anioInicio, anioFin: actual.anioFin, ...cambios })
    if (errorAnios) return response.status(400).json({ error: errorAnios })

    if ('serieId' in cambios) {
      cambios.serieId = cambios.serieId || null
      if (cambios.serieId && !(await Serie.exists({ _id: cambios.serieId }))) {
        return response.status(400).json({ error: 'Serie no encontrada' })
      }
    }
    if ('images' in cambios && fotosNoValidas(cambios.images, actual.images)) {
      return response.status(400).json({ error: 'Imágenes no válidas' })
    }
    if (cambios.portada) {
      const { images, serieId } = { images: actual.images, serieId: actual.serieId, ...cambios }
      if (!valeParaPortada(cambios.portada.foto, images, serieId && await Serie.findById(serieId))) {
        return response.status(400).json({ error: 'Para salir en la portada, la obra tiene que estar en una serie y la foto tiene que ser suya o la portada de su serie' })
      }
    }

    const result = await Obra.findByIdAndUpdate(id, cambios, {
      returnDocument: 'after',
      runValidators: true,
    })

    // Serie.obras y las miniaturas se mantienen sincronizadas
    if ('serieId' in cambios && String(actual.serieId) !== String(result.serieId)) {
      if (actual.serieId) await sacarDeSerie(actual, actual.serieId)
      if (result.serieId) await meterEnSerie(result, result.serieId)
    } else if ('images' in cambios && result.serieId) await meterEnSerie(result, result.serieId)
    if ('images' in cambios) {
      await retirarFotos(result, actual.images.filter((imagen) => !result.images.includes(imagen)))
    }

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
    await eliminarObra(id)
    response.status(204).end()
  } catch (err) {
    next(err)
  }
})

obrasRouter.post('/', userExtractor, async (req, res, next) => {
  try {
    const { title, material, largo, ancho, alto, descripcion, anioInicio, anioFin, images, serieId } = req.body

    if (!Array.isArray(images) || !images.every(esImagenPropia)) {
      return res.status(400).json({ error: 'Imágenes no válidas' })
    }

    const errorAnios = errorPeriodo({ anioInicio, anioFin })
    if (errorAnios) return res.status(400).json({ error: errorAnios })

    // La serie es opcional: sin ella, la obra no se ve en la web hasta que se le asigne una
    if (serieId && !(await Serie.exists({ _id: serieId }))) {
      return res.status(400).json({ error: 'Serie no encontrada' })
    }

    const newObra = new Obra({
      title,
      images,
      material,
      largo,
      ancho,
      alto,
      descripcion,
      anioInicio,
      anioFin,
      serieId: serieId || null,
    })

    const savedObra = await guardarConSlug(newObra)

    if (savedObra.serieId) await meterEnSerie(savedObra, savedObra.serieId)

    res.json(savedObra)
  } catch (err) {
    next(err)
  }
})

module.exports = obrasRouter
