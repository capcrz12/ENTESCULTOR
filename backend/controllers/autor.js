const autorRouter = require('express').Router()
const Autor = require('../models/Autor')
const userExtractor = require('../middlewares/userExtractor')
const { actualizarConCampos } = require('../camposPermitidos')


autorRouter.get('/', async (request, response, next) => {
  try {
    const autor = await Autor.find({})
    response.json(autor)
  } catch(err) { next(err)}
})

// Edición unificada (#33), también de las fotos: la primera es el retrato
autorRouter.put('/:id', userExtractor, actualizarConCampos(Autor, ['texto', 'tituloTrabajo', 'textoTrabajo', 'images']))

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