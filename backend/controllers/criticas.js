const criticasRouter = require('express').Router()
const Critica = require('../models/Critica')
const userExtractor = require('../middlewares/userExtractor')
const { actualizarConCampos } = require('../camposPermitidos')
const deleteImage = require('./deleteImage')
const { esImagenPropia } = require('../cloudinaryConfig')
const { guardarConSlug } = require('../slug')


criticasRouter.get('/', async (request, response, next) => {
  try {
    const criticas = await Critica.find({})
    response.json(criticas)
  } catch (err) { next(err)}
})

criticasRouter.get('/:id', async (request, response, next) => {
  const { id } = request.params
  
  try {
    const critica = await Critica.findById(id)
    critica
      ? response.json(critica)
      : response.status(404).end()
  } catch(err) { next(err)}
})

criticasRouter.put('/autor/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const critica = request.body

  const newCriticaInfo = {
    autor: critica.autor
  }

  try {
    const result = await Critica.findByIdAndUpdate(id, newCriticaInfo, { returnDocument: 'after' })
    response.json(result)
  } catch (err) { next(err)}
})

criticasRouter.put('/fecha/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const critica = request.body

  const newCriticaInfo = {
    fecha: critica.fecha
  }

  try {
    const result = await Critica.findByIdAndUpdate(id, newCriticaInfo, { returnDocument: 'after' })
    response.json(result)
  } catch (err) { next(err)}
})

criticasRouter.put('/texto/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const critica = request.body

  const newCriticaInfo = {
    texto: critica.texto
  }

  try {
    const result = await Critica.findByIdAndUpdate(id, newCriticaInfo, { returnDocument: 'after' })
    response.json(result)
  } catch (err) { next(err)}
})

criticasRouter.put('/deleteImage/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const { image } = request.body

  try {
    const criticaActual = await Critica.findById(id)
    const imagenes = criticaActual.images.filter((imagen) => imagen !== image)

    const result = await Critica.findByIdAndUpdate(id, { images: imagenes }, { returnDocument: 'after' })

    // Solo se borra de Cloudinary si ningún otro documento usa la imagen
    if (!(await Critica.exists({ images: image }))) await deleteImage(image)

    response.json(result)
  } catch(err) { next(err)}
})

// El panel sube la imagen a Cloudinary y envía su URL (#30)
criticasRouter.put('/uploadImage/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const { image } = request.body

  if (!esImagenPropia(image)) {
    return response.status(400).json({ error: 'Imagen no válida' })
  }

  try {
    const result = await Critica.findByIdAndUpdate(id, { $push: { images: image } }, { returnDocument: 'after' })

    response.json(result)
  } catch(err) { next(err)}
})

// Edición unificada (#33): un objeto parcial con cualquiera de estos campos.
// Las fotos también (ver camposPermitidos.js).
criticasRouter.put('/:id', userExtractor, actualizarConCampos(Critica, ['autor', 'fecha', 'texto', 'images']))

criticasRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params

  try {
    const critica = await Critica.findByIdAndDelete(id)

    // Solo se borran de Cloudinary las imágenes que no usa ningún otro documento
    for (const imagen of critica?.images ?? []) {
      if (!(await Critica.exists({ images: imagen }))) await deleteImage(imagen)
    }

    response.status(204).end()
  } catch (err) { next(err)}
})

// El panel sube las imágenes a Cloudinary y envía sus URLs (#30)
criticasRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const critica = request.body

    const urlImages = critica.images ?? []
    if (!Array.isArray(urlImages) || !urlImages.every(esImagenPropia)) {
      return response.status(400).json({ error: 'Imágenes no válidas' })
    }

    const newCritica = new Critica({
      autor: critica.autor,
      fecha: critica.fecha,
      texto: critica.texto,
      images: urlImages
    })

    const savedCritica = await guardarConSlug(newCritica)
    response.json(savedCritica)
  } catch (err) { next(err)}
})

module.exports = criticasRouter