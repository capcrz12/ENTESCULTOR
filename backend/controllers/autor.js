const autorRouter = require('express').Router()
const Autor = require('../models/Autor')
const userExtractor = require('../middlewares/userExtractor')
const deleteImage = require('./deleteImage')
const { esImagenPropia } = require('../cloudinaryConfig')


autorRouter.get('/', async (request, response, next) => {
  try {
    const autor = await Autor.find({})
    response.json(autor)
  } catch(err) { next(err)}
})

// El panel sube la imagen a Cloudinary y envía su URL (#30)
autorRouter.put('/image', userExtractor, async (request, response, next) => {
  const { image } = request.body

  if (!esImagenPropia(image)) {
    return response.status(400).json({ error: 'Imagen no válida' })
  }

  try {
    const autor = await Autor.find({})
    const { id, image: anterior } = autor[0]

    const result = await Autor.findByIdAndUpdate(id, { image }, { returnDocument: 'after' })
    if (anterior && anterior !== image) await deleteImage(anterior)

    response.json(result)
  } catch (err) { next(err)}
})

autorRouter.put('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const autor = request.body

  const newAutorInfo = {
    texto: autor.texto
  }

  try {
    const result = await Autor.findByIdAndUpdate(id, newAutorInfo, { returnDocument: 'after' })
    response.json(result)
  } catch(err) { next(err)}
})

autorRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const {texto} = request.body

    const autor = await Autor.find()
    const id = autor[0].id

    const newAutor = {
      texto,
      image: ''
    }

    const result = await Autor.findByIdAndUpdate(id, newAutor)
      
    response.json(result)
  } catch (err) { next(err)}
})


module.exports = autorRouter