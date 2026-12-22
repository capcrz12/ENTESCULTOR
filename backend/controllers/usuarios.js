const bcrypt = require('bcrypt')
const usuariosRouter = require('express').Router()
const Usuario = require('../models/Usuario')
const userExtractor = require('../middlewares/userExtractor')



// Con sesión, igual que el POST: la lista lleva los nombres de usuario y emails del panel (#106)
usuariosRouter.get('/', userExtractor, async (request, response, next) => {
  try {
    const usuarios = await Usuario.find({})
    response.json(usuarios)
  } catch (err) { next(err)}
})

usuariosRouter.post('/', userExtractor, async (request, response, next) => {
  try {
    const {body} = request
    const {nombreUsuario, nombre, password} = body
    // El email es opcional, pero si llega se guarda: lo usa la recuperación de contraseña (#97).
    // Vacío cuenta como sin email, para que no ocupe un valor en el índice único.
    const email = typeof body.email === 'string' && body.email.trim() ? body.email.trim() : undefined

    // Complejidad algoritmica con la que se hashea la contraseña
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    const usuario = new Usuario({
      nombreUsuario,
      nombre,
      passwordHash,
      email
    })

    const savedUsuario = await usuario.save()

    response.json(savedUsuario)
  } catch (err) { next(err)}
})

module.exports = usuariosRouter