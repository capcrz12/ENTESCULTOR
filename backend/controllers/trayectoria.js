const trayectoriaRouter = require('express').Router()
const Hito = require('../models/Hito')
const userExtractor = require('../middlewares/userExtractor')
const { elegirCampos, actualizarConCampos } = require('../camposPermitidos')
const { esImagenPropia } = require('../cloudinaryConfig')
const { errorPeriodo } = require('../periodo')
const deleteImage = require('./deleteImage')

// Hitos de la trayectoria del autor (#54). Los eventos y artículos marcados van en sus propias rutas:
// la web los junta.
const CAMPOS_HITO = ['title', 'anioInicio', 'anioFin', 'descripcion', 'image']

trayectoriaRouter.get('/', async (request, response, next) => {
  try {
    response.json(await Hito.find({}))
  } catch (err) { next(err) }
})

trayectoriaRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const datos = elegirCampos(request.body, CAMPOS_HITO)
    if (datos.image && !esImagenPropia(datos.image)) return response.status(400).json({ error: 'Imagen no válida' })
    const error = errorPeriodo(datos)
    if (error) return response.status(400).json({ error })

    response.json(await new Hito(datos).save())
  } catch (err) { next(err) }
})

// Edición unificada (#33). El periodo se comprueba con el año que no se cambia, si llega solo uno.
trayectoriaRouter.put('/:id', userExtractor, actualizarConCampos(Hito, CAMPOS_HITO, (actual, cambios) =>
  errorPeriodo({ anioInicio: actual.anioInicio, anioFin: actual.anioFin, ...cambios })))

trayectoriaRouter.delete('/:id', userExtractor, async (request, response, next) => {
  try {
    const hito = await Hito.findByIdAndDelete(request.params.id)
    // Solo se borra de Cloudinary si ningún otro hito usa la foto
    if (hito?.image && !(await Hito.exists({ image: hito.image }))) await deleteImage(hito.image)
    response.status(204).end()
  } catch (err) { next(err) }
})

module.exports = trayectoriaRouter
