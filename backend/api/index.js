// Para utilizar las variables de entorno (fichero .env)
require('dotenv').config()

// Conectarse a la base de datos
require('../mongo')

const express = require('express')

const app = express()
const cors = require('cors')

// Obtenemos los middlewares
const notFound = require('../middlewares/notFound')
const handlerErrors = require('../middlewares/handlerErrors')

// Obtenemos los controladores
const seriesRouter = require('../controllers/series')
const obrasRouter = require('../controllers/obras')
const autorRouter = require('../controllers/autor')
const articulosRouter = require('../controllers/articulos')
const eventosRouter = require('../controllers/eventos')
const criticasRouter = require('../controllers/criticas')
const trayectoriaRouter = require('../controllers/trayectoria')
const usuariosRouter = require('../controllers/usuarios')
const loginRouter = require('../controllers/login')
const uploadsRouter = require('../controllers/uploads')
const statsRouter = require('../controllers/stats')
const contactoRouter = require('../controllers/contacto')

// La API solo recibe JSON con textos y URLs: las imágenes van directas a Cloudinary (#30).
// 1 MB sobra (la respuesta más grande, todos los artículos, pesa ~60 KB) y evita que cualquiera,
// sin sesión, haga leer al backend cuerpos enormes (#110). Lo que pase de ahí responde 413.
app.use(express.json({ limit: '1mb' }))
// El navegador llama a la API desde el dominio del frontend (rewrite /api/* de Next, #32),
// así que no necesita CORS. Solo se permite el origen del frontend por si algo llama directamente.
const origenesPermitidos = ['http://localhost:3000']
try {
  if (process.env.FRONTEND_URL) origenesPermitidos.push(new URL(process.env.FRONTEND_URL).origin)
} catch {
  console.error('FRONTEND_URL no es una URL válida:', process.env.FRONTEND_URL)
}
app.use(cors({ origin: origenesPermitidos }))

// PAGINA PRINCIAL
app.get('/', (request, response) => {
  response.send('<h1>Página principal backend</h1>')
})

// API INICIO
app.get('/api', (request, response) => {
  response.send('<h1>API backend</h1>')
})

// SERIES
app.use('/api/series', seriesRouter)

// OBRAS
app.use('/api/obras', obrasRouter)

// AUTOR
app.use('/api/autor', autorRouter)

// ARTICULOS
app.use('/api/articulos', articulosRouter)

// EVENTOS
app.use('/api/eventos', eventosRouter)

// CRITICAS
app.use('/api/criticas', criticasRouter)

// TRAYECTORIA (#54): los hitos de la página del autor
app.use('/api/trayectoria', trayectoriaRouter)

// USUARIOS
app.use('/api/usuarios', usuariosRouter)

// SUBIDAS (firma para subir imágenes a Cloudinary desde el panel)
app.use('/api/uploads', uploadsRouter)

// LOGIN
app.use('/api/login', loginRouter)

// ESTADÍSTICAS DE VISITAS (#63): recogida pública y lectura con sesión
app.use('/api/stats', statsRouter)

// CONTACTO (#52)
app.use('/api/contacto', contactoRouter)

// En el caso de no encontrar la url indicada
app.use(notFound)

// Manejo de errores
app.use(handlerErrors)

const PORT = process.env.PORT
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

module.exports = app
