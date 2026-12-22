const crypto = require('crypto')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const nodemailer = require('nodemailer')
const loginRouter = require('express').Router()
const Usuario = require('../models/Usuario')
const userExtractor = require('../middlewares/userExtractor')
const limiteIntentos = require('../middlewares/limiteIntentos')
const { DURACION_SEGUNDOS, ponerCookieSesion, borrarCookieSesion } = require('../sesion')

// Máximo de intentos seguidos (#32): 5 logins cada 15 minutos por IP y usuario (uno correcto
// borra el contador, así que en la práctica son 5 fallos seguidos),
// y 5 correos de recuperación por hora por IP y correo, con un máximo de 20 por IP (#108)
const limiteLogin = limiteIntentos({
  prefijo: 'login',
  maximo: 5,
  ventanaMs: 15 * 60 * 1000,
  extraerClave: (request) => request.body?.nombreUsuario,
})
// Huella de la contraseña actual. Va dentro del token de recuperación: al cambiar la contraseña
// cambia la huella, así que el enlace solo sirve una vez (#99)
const huellaPassword = (usuario) =>
  crypto.createHash('sha256').update(String(usuario.passwordHash)).digest('hex').slice(0, 16)

// Comprueba un token de recuperación: firma, caducidad, tipo 'reset' y que la contraseña no haya
// cambiado desde que se envió el enlace. Devuelve el usuario o null.
const usuarioDelTokenReset = async (token) => {
  let decoded
  try {
    decoded = jwt.verify(String(token || ''), process.env.SECRET)
  } catch {
    return null
  }
  if (decoded.tipo !== 'reset' || !decoded.id) return null
  const usuario = await Usuario.findById(decoded.id)
  if (!usuario || decoded.huella !== huellaPassword(usuario)) return null
  return usuario
}

const limiteEmail = limiteIntentos({
  prefijo: 'email',
  maximo: 5,
  ventanaMs: 60 * 60 * 1000,
  extraerClave: (request) => request.body?.email,
})
// Sin este, cambiando de email se podría probar una lista entera desde la misma IP (#108)
const limiteEmailPorIp = limiteIntentos({
  prefijo: 'email-ip',
  maximo: 20,
  ventanaMs: 60 * 60 * 1000,
  propiedad: 'limiteIp',
})

// La recuperación responde lo mismo y tarda lo mismo esté o no registrado el email, para que no
// sirva para averiguar qué emails tienen cuenta en el panel (#108). Con un email registrado se
// espera al envío del correo: el mínimo debe superar lo que tarda Gmail, o el tiempo lo delataría.
const RESPUESTA_RECUPERACION = 'Si el correo está registrado, recibirás un enlace para restablecer la contraseña'
const TIEMPO_MINIMO_RECUPERACION_MS = 3000
const esperarHasta = (momento) => new Promise((resolve) => setTimeout(resolve, Math.max(0, momento - Date.now())))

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

    // El intento ya se ha contado al llegar (#115); un login correcto borra el contador
    if (!(usuario && passwordCorrecto)) {
      return response.status(401).json({
        error: 'Usuario o contraseña inválido'
      })
    }

    await request.limite.reiniciar()

    // tipo 'sesion': userExtractor solo acepta tokens de este tipo (#99)
    const userForToken = {
      id: usuario._id,
      nombreUsuario: usuario.nombreUsuario,
      tipo: 'sesion'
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

// Si el envío falla solo se registra: responder otra cosa delataría que el email está registrado.
// Ni el correo ni su contenido van al log: el enlace lleva el token (#99)
const enviarCorreoRecuperacion = async (usuario, email) => {
  // tipo 'reset': solo sirve para cambiar la contraseña, no como sesión (#99)
  const token = jwt.sign(
    { id: usuario._id, tipo: 'reset', huella: huellaPassword(usuario) },
    process.env.SECRET,
    { expiresIn: '1h' }
  )

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Recuperación de contraseña gestion entescultor',
      text: `Haz clic en el siguiente enlace para recuperar tu contraseña: ${process.env.FRONTEND_URL}reset?token=${token}`
    })
    console.log('Correo de recuperación enviado')
  } catch (error) {
    console.error('Error enviando el correo de recuperación:', error.code || error.name, error.responseCode || '')
  }
}

loginRouter.post('/email', limiteEmailPorIp, limiteEmail, async (request, response, next) => {
  const inicio = Date.now()
  try {
    const { email } = request.body
    // Sin email, findOne({ email: undefined }) encontraría a un usuario sin email (#97)
    if (typeof email !== 'string' || !email.trim()) {
      return response.status(400).json({ error: 'Indica el correo electrónico' })
    }
    const usuario = await Usuario.findOne({ email })
    if (usuario) await enviarCorreoRecuperacion(usuario, email)

    await esperarHasta(inicio + TIEMPO_MINIMO_RECUPERACION_MS)
    response.status(200).json({ mensaje: RESPUESTA_RECUPERACION })
  } catch (err) {
    next(err)
  }
})

loginRouter.post('/reset-password', async (request, response, next) => {
  try {
    const { token, newPassword } = request.body || {}

    const usuario = await usuarioDelTokenReset(token)
    if (!usuario) {
      return response.status(401).json({
        error: 'Token inválido o expirado'
      })
    }

    if (typeof newPassword !== 'string' || newPassword.length === 0) {
      return response.status(400).json({ error: 'Falta la nueva contraseña' })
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

loginRouter.post('/check-token', async (request, response, next) => {
  try {
    const usuario = await usuarioDelTokenReset(request.body?.token)
    if (!usuario) return response.status(401).send('Token inválido o expirado')
    response.status(200).send('Token válido')
  } catch (err) { next(err) }
})

module.exports = loginRouter