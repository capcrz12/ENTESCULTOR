const contactoRouter = require('express').Router()
const limiteIntentos = require('../middlewares/limiteIntentos')
const { enviarCorreo } = require('../correo')

// Formulario de contacto (#52). El mensaje se envía por correo y no se guarda en ningún sitio.
const DESTINO = process.env.EMAIL_CONTACTO || 'indalecio@entescultor.com'

const MAXIMO = { nombre: 100, email: 200, asunto: 150, mensaje: 5000 }
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/

// Deja los datos ya limpios en request.contacto, o responde 400
const validar = (request, response, next) => {
  const cuerpo = request.body || {}
  const datos = {}
  for (const [campo, maximo] of Object.entries(MAXIMO)) {
    const texto = typeof cuerpo[campo] === 'string' ? cuerpo[campo].trim() : ''
    if (texto.length > maximo) {
      return response.status(400).json({ error: `El campo ${campo} es demasiado largo (máximo ${maximo} caracteres)` })
    }
    // Solo el mensaje puede tener varias líneas
    datos[campo] = campo === 'mensaje' ? texto : texto.replace(/\s+/g, ' ')
  }

  if (!datos.nombre) return response.status(400).json({ error: 'Falta el nombre' })
  if (!EMAIL.test(datos.email)) return response.status(400).json({ error: 'El correo electrónico no es válido' })
  if (!datos.mensaje) return response.status(400).json({ error: 'Falta el mensaje' })

  request.contacto = datos
  next()
}

// Campo trampa: en la página no se ve, así que solo lo rellenan los programas de spam. Se les responde
// como si todo hubiera ido bien, para que no prueben de otra forma.
const descartarSpam = (request, response, next) =>
  request.body.web ? response.status(204).end() : next()

// 5 mensajes por hora desde la misma IP. Va después de validar: un dato mal escrito no gasta un intento.
const limite = limiteIntentos({ prefijo: 'contacto', maximo: 5, ventanaMs: 60 * 60 * 1000 })

contactoRouter.post('/', validar, descartarSpam, limite, async (request, response) => {
  const { nombre, email, asunto, mensaje } = request.contacto
  try {
    await enviarCorreo({
      to: DESTINO,
      replyTo: { name: nombre, address: email }, // «Responder» escribe a quien ha mandado el mensaje
      subject: `Mensaje desde la web: ${asunto || nombre}`,
      text: `${mensaje}\n\n—\n${nombre}\n${email}\n\nEnviado desde el formulario de contacto de la web. Puedes responder a este correo.`,
    })
    response.status(204).end()
  } catch (error) {
    // Sin los datos de la persona en el registro
    console.error('Error enviando el mensaje de contacto:', error.code || error.name, error.responseCode || '')
    response.status(502).json({ error: 'No se ha podido enviar el mensaje' })
  }
})

module.exports = contactoRouter
