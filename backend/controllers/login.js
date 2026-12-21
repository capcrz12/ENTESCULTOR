const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const nodemailer = require('nodemailer')
const loginRouter = require('express').Router()
const Usuario = require('../models/Usuario')
const userExtractor = require('../middlewares/userExtractor')
const limiteIntentos = require('../middlewares/limiteIntentos')
const { DURACION_SEGUNDOS, ponerCookieSesion, borrarCookieSesion } = require('../sesion')

// Máximo de intentos seguidos (#32): 5 logins fallidos cada 15 minutos por IP y usuario,
// y 5 correos de recuperación por hora por IP y correo
const limiteLogin = limiteIntentos({
  prefijo: 'login',
  maximo: 5,
  ventanaMs: 15 * 60 * 1000,
  extraerClave: (request) => request.body?.nombreUsuario,
})
const limiteEmail = limiteIntentos({
  prefijo: 'email',
  maximo: 5,
  ventanaMs: 60 * 60 * 1000,
  extraerClave: (request) => request.body?.email,
})

//Configuración de nodemailer
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

// Comprobamos si el usuario y la contraseña existen y son correctos.
// La sesión va en una cookie httpOnly (#32): el token no se devuelve en el cuerpo.
loginRouter.post('/', limiteLogin, async (request, response, next) => {
  try {
    const { nombreUsuario, password } = request.body || {}

    const usuario = typeof nombreUsuario === 'string' && typeof password === 'string'
      ? await Usuario.findOne({ nombreUsuario })
      : null

    const passwordCorrecto = usuario === null
      ? false
      : await bcrypt.compare(password, usuario.passwordHash)

    if (!(usuario && passwordCorrecto)) {
      await request.limite.contar()
      return response.status(401).json({
        error: 'Usuario o contraseña inválido'
      })
    }

    await request.limite.reiniciar()

    const userForToken = {
      id: usuario._id,
      nombreUsuario: usuario.nombreUsuario
    }

    const token = jwt.sign(
      userForToken,
      process.env.SECRET,
      {
        expiresIn: DURACION_SEGUNDOS   // El token expira en 1 día, igual que la cookie
      }
    )

    ponerCookieSesion(request, response, token)
    response.send({
      nombre: usuario.nombre,
      nombreUsuario: usuario.nombreUsuario
    })
  } catch (err) {
    console.error('Error en la ruta de login:', err)
    next(err)
  }
})

// Usuario de la sesión actual (o 401 si no hay sesión válida). Lo usa el panel para saber
// si puede mostrarse antes de cargar ningún dato (#32).
loginRouter.get('/sesion', userExtractor, async (request, response, next) => {
  try {
    const usuario = await Usuario.findById(request.userId)
    if (!usuario) {
      borrarCookieSesion(request, response)
      return response.status(401).json({ error: 'La sesión no es válida. Vuelve a iniciar sesión' })
    }
    response.json({ nombre: usuario.nombre, nombreUsuario: usuario.nombreUsuario })
  } catch (err) { next(err) }
})

// Cerrar sesión: borra la cookie
loginRouter.post('/logout', (request, response) => {
  borrarCookieSesion(request, response)
  response.status(204).end()
})

loginRouter.post('/email', limiteEmail, async (request, response, next) => {
  try {
    const { email } = request.body
    await request.limite.contar()
    console.log('Recuperación de contraseña solicitada para:', email)

    const usuario = await Usuario.findOne({ email })

    if (!usuario) {
      return response.status(401).json({
        error: 'Este correo electrónico no está registrado'
      })
    }

    const token = jwt.sign({ id: usuario._id }, process.env.SECRET, { expiresIn: '1h' })


    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Recuperación de contraseña gestion entescultor',
      text: `Haz clic en el siguiente enlace para recuperar tu contraseña: ${process.env.FRONTEND_URL}reset?token=${token}`
    }

    console.log('Enviando correo de recuperación a:', email)
    console.log('Contenido del correo:', mailOptions)

    try {
      await transporter.sendMail(mailOptions)
      response.status(200).send('Correo de recuperación enviado')
    } catch (error) {
      console.error('Error enviando el correo de recuperación:', error)
      response.status(500).send('Error enviando el correo de recuperación')
    }

  } catch (err) {
    console.error('Error en la ruta de recuperación de contraseña:', err)
    next(err)
  }
})

loginRouter.post('/reset-password', async (request, response, next) => {
  try {
    const { token, newPassword } = request.body

    const decoded = jwt.verify(token, process.env.SECRET)
    const usuario = await Usuario.findById(decoded.id)

    if (!usuario) {
      return response.status(401).json({
        error: 'Token inválido o expirado'
      })
    }

    const saltRounds = 10
    const passwordHash = await bcrypt.hash(newPassword, saltRounds)

    usuario.passwordHash = passwordHash
    await usuario.save()

    response.status(200).send('Contraseña actualizada correctamente')
  } catch (err) {
    console.error('Error en la ruta de cambio de contraseña:', err)
    next(err)
  }
})

loginRouter.post('/check-token', async (request, response) => {
  try {
    const { token } = request.body
    jwt.verify(token, process.env.SECRET)
    response.status(200).send('Token válido')
  } catch (err) {
    console.error('Error en la ruta de verificación de token:', err)
    response.status(401).send('Token inválido o expirado')
  }
}) 

module.exports = loginRouter