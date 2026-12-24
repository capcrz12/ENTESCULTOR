const articulosRouter = require('express').Router()
const Articulo = require('../models/Articulo')
const userExtractor = require('../middlewares/userExtractor')
const { actualizarConCampos } = require('../camposPermitidos')
const deleteImage = require('./deleteImage')
const { esImagenPropia } = require('../cloudinaryConfig')
const { guardarConSlug } = require('../slug')


articulosRouter.get('/', async (request, response, next) => {
  try {
    const articulos = await Articulo.find({})
    response.json(articulos)
  } catch(err) { next(err)}
})

articulosRouter.get('/:id', async (request, response, next) => {
  const { id } = request.params
  
  try {
    const articulo = Articulo.findById(id)
    articulo
      ? response.json(articulo)
      : response.status(404).end()
  } catch(err) { next(err)}
})

articulosRouter.put('/title/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const articulo = request.body

  const newArticuloInfo = {
    title: articulo.title
  }

  try {
    const result = await Articulo.findByIdAndUpdate(id, newArticuloInfo, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

articulosRouter.put('/fecha/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const articulo = request.body

  const newArticuloInfo = {
    fecha: articulo.fecha
  }

  try {
    const result = await Articulo.findByIdAndUpdate(id, newArticuloInfo, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

articulosRouter.put('/texto/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const articulo = request.body

  const newArticuloInfo = {
    texto: articulo.texto
  }

  try {
    const result = await Articulo.findByIdAndUpdate(id, newArticuloInfo, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

articulosRouter.put('/url/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const articulo = request.body

  const newArticuloInfo = {
    url: articulo.url
  }

  try {
    const result = await Articulo.findByIdAndUpdate(id, newArticuloInfo, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

// El panel sube la imagen a Cloudinary y envía su URL (#30)
articulosRouter.put('/image/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const { image } = request.body

  if (!esImagenPropia(image)) {
    return response.status(400).json({ error: 'Imagen no válida' })
  }

  try {
    const articuloActual = await Articulo.findById(id)
    const result = await Articulo.findByIdAndUpdate(id, { image }, { returnDocument: 'after' })
    if (articuloActual?.image && articuloActual.image !== image) await deleteImage(articuloActual.image)
    response.json(result)
  } catch(err) { next(err)}
})

// Edición unificada (#33): un objeto parcial con cualquiera de estos campos.
// Las fotos también (ver camposPermitidos.js).
articulosRouter.put('/:id', userExtractor, actualizarConCampos(Articulo, ['title', 'fecha', 'texto', 'url', 'enTrayectoria', 'image']))

articulosRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params

  try {
    const articulo = await Articulo.findByIdAndDelete(id)
    if (articulo?.image) await deleteImage(articulo.image)
    response.status(204).end()
  } catch(err) { next(err)}
})

// La imagen es opcional: si la hay, el panel la ha subido antes a Cloudinary (#30)
articulosRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const articulo = request.body

    const url = articulo.image || ''
    if (url && !esImagenPropia(url)) {
      return response.status(400).json({ error: 'Imagen no válida' })
    }

    const newArticulo = new Articulo({
      title: articulo.titulo,
      fecha: articulo.fecha,
      texto: articulo.texto,
      image: url,
      url: articulo.url,
      enTrayectoria: articulo.enTrayectoria
    })

    const savedArticulo = await guardarConSlug(newArticulo)
    response.json(savedArticulo)
    
  } catch (err) { next(err)}
})

module.exports = articulosRouter