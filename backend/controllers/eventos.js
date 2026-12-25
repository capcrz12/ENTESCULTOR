const eventosRouter = require('express').Router()
const Evento = require('../models/Evento')
const userExtractor = require('../middlewares/userExtractor')
const { actualizarConCampos } = require('../camposPermitidos')
const deleteImage = require('./deleteImage')
const { esImagenPropia } = require('../cloudinaryConfig')
const { guardarConSlug } = require('../slug')
const { errorFechas } = require('../fechasEvento')


eventosRouter.get('/', async (request, response, next) => {
  try {
    const eventos = await Evento.find({})
    response.json(eventos)
  } catch (err) { next(err)}
})

eventosRouter.get('/:id', async (request, response, next) => {
  const { id } = request.params
  
  try {
    const evento = await Evento.findById(id)
    evento
      ? response.json(evento)
      : response.status(404).end()
  } catch(err) { next(err)}
})

eventosRouter.put('/title/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const eventos = request.body

  const newEventosInfo = {
    title: eventos.title
  }

  try {
    const result = await Evento.findByIdAndUpdate(id, newEventosInfo, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

eventosRouter.put('/fecha/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const evento = request.body

  const newEventoRouter = {
    fecha: evento.fecha
  }

  try {
    const result = await Evento.findByIdAndUpdate(id, newEventoRouter, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

eventosRouter.put('/nota/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const evento = request.body

  const newEventoRouter = {
    nota: evento.nota
  }

  try {
    const result = await Evento.findByIdAndUpdate(id, newEventoRouter, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

eventosRouter.put('/enlace/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const evento = request.body

  const newEventoEnlace = {
    enlace: evento.enlace
  }

  try {
    const result = await Evento.findByIdAndUpdate(id, newEventoEnlace, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

eventosRouter.put('/url/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const evento = request.body

  const newEventoRouter = {
    url: evento.url
  }

  try {
    const result = await Evento.findByIdAndUpdate(id, newEventoRouter, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

eventosRouter.put('/deleteImage/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const { image } = request.body

  try {
    const eventoActual = await Evento.findById(id)
    const imagenes = eventoActual.images.filter((imagen) => imagen !== image)

    const result = await Evento.findByIdAndUpdate(id, { images: imagenes }, { returnDocument: 'after' })

    // Solo se borra de Cloudinary si ningún otro documento usa la imagen
    if (!(await Evento.exists({ images: image }))) await deleteImage(image)

    response.json(result)
  } catch(err) { next(err)}
})

// El panel sube la imagen a Cloudinary y envía su URL (#30)
eventosRouter.put('/uploadImage/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const { image } = request.body

  if (!esImagenPropia(image)) {
    return response.status(400).json({ error: 'Imagen no válida' })
  }

  try {
    const result = await Evento.findByIdAndUpdate(id, { $push: { images: image } }, { returnDocument: 'after' })

    response.json(result)
  } catch(err) { next(err)}
})

// Edición unificada (#33): un objeto parcial con cualquiera de estos campos.
// Las fotos también (ver camposPermitidos.js).
// Las fechas se comprueban con la que no se cambia, si llega solo una
const CAMPOS_EVENTO = ['title', 'fecha', 'fechaFin', 'lugar', 'horario', 'nota', 'url', 'enlace', 'enTrayectoria', 'images']
eventosRouter.put('/:id', userExtractor, actualizarConCampos(Evento, CAMPOS_EVENTO, (actual, cambios) =>
  errorFechas({ fecha: actual.fecha, fechaFin: actual.fechaFin, ...cambios })))

eventosRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params

  try {
    const evento = await Evento.findByIdAndDelete(id)

    // Solo se borran de Cloudinary las imágenes que no usa ningún otro documento
    for (const imagen of evento?.images ?? []) {
      if (!(await Evento.exists({ images: imagen }))) await deleteImage(imagen)
    }

    response.status(204).end()
  } catch (err) { next(err)}
})

// El panel sube las imágenes a Cloudinary y envía sus URLs (#30)
eventosRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const evento = request.body

    const urlImages = evento.images ?? []
    if (!Array.isArray(urlImages) || !urlImages.every(esImagenPropia)) {
      return response.status(400).json({ error: 'Imágenes no válidas' })
    }

    const error = errorFechas(evento)
    if (error) return response.status(400).json({ error })

    const newEvento = new Evento({
      title: evento.title,
      fecha: evento.fecha,
      fechaFin: evento.fechaFin,
      lugar: evento.lugar,
      horario: evento.horario,
      nota: evento.nota,
      url: evento.url,
      images: urlImages,
      enlace: evento.enlace,
      enTrayectoria: evento.enTrayectoria
    })

    const savedEvento = await guardarConSlug(newEvento)
    response.json(savedEvento)
  } catch (err) { next(err)}
})

module.exports = eventosRouter