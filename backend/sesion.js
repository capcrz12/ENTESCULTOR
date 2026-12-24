// Sesión del panel en una cookie httpOnly (#32): el JavaScript de la página no puede leer el
// token, así que un script inyectado (XSS) no puede robarlo.
//
// El navegador habla con la API a través del propio dominio del frontend (rewrite /api/* en
// next.config.js), así que la cookie es de primera parte y basta con SameSite=Lax.

const crypto = require('crypto')

const NOMBRE_COOKIE = 'sesion'
const DURACION_SEGUNDOS = 60 * 60 * 24 // 1 día, igual que el JWT

// Secure solo si la petición llegó por HTTPS (en Vercel, siempre; en local, http://localhost)
const esHttps = (request) =>
  request.secure || String(request.get('x-forwarded-proto') || '').split(',')[0].trim() === 'https'

const opcionesCookie = (request) => ({
  httpOnly: true,
  secure: esHttps(request),
  sameSite: 'lax',
  path: '/',
})

const leerCookieSesion = (request) => {
  const cabecera = request.get('cookie') || ''
  for (const parte of cabecera.split(';')) {
    const [nombre, ...valor] = parte.trim().split('=')
    if (nombre === NOMBRE_COOKIE) return decodeURIComponent(valor.join('='))
  }
  return ''
}

const ponerCookieSesion = (request, response, token) =>
  response.cookie(NOMBRE_COOKIE, token, { ...opcionesCookie(request), maxAge: DURACION_SEGUNDOS * 1000 })

const borrarCookieSesion = (request, response) =>
  response.clearCookie(NOMBRE_COOKIE, opcionesCookie(request))

// Huella de la contraseña actual. Va dentro de los tokens: al cambiar la contraseña cambia la huella, así
// que el enlace de recuperación solo sirve una vez (#99) y se sabe si una sesión es de antes del cambio (#109)
const huellaPassword = (usuario) =>
  crypto.createHash('sha256').update(String(usuario.passwordHash)).digest('hex').slice(0, 16)

module.exports = { DURACION_SEGUNDOS, huellaPassword, leerCookieSesion, ponerCookieSesion, borrarCookieSesion }
