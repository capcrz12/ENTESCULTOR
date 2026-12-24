// Analítica de visitas propia, anónima y sin cookies (#63).
//
// La web pública avisa de cada página vista (POST /hit) y de algunas interacciones (POST /evento)
// con navigator.sendBeacon. Aquí se suman en documentos por día y página (models/StatsDia).
// Con las visitas no se guarda la IP ni nada que identifique a nadie (el límite contra abusos sí la
// guarda, como mucho una hora: limiteStats). Si cambia lo que se recoge, hay que actualizar /privacidad: los visitantes únicos se cuentan con una
// huella que lleva una sal diaria aleatoria, y la sal y las huellas se borran al día siguiente.
// No cuentan los bots ni las visitas con sesión del panel abierta (el propio autor).
// Los datos se leen solo con sesión (GET /resumen, /obras, /obras/:id, /series) para el dashboard (#64).
const crypto = require('crypto')
const express = require('express')
const jwt = require('jsonwebtoken')
const { isValidObjectId } = require('mongoose')
const StatsDia = require('../models/StatsDia')
const VisitanteDia = require('../models/VisitanteDia')
const SalDiaria = require('../models/SalDiaria')
const Serie = require('../models/Serie')
const Obra = require('../models/Obra')
const Evento = require('../models/Evento')
const Articulo = require('../models/Articulo')
const Critica = require('../models/Critica')
const userExtractor = require('../middlewares/userExtractor')
const limiteIntentos = require('../middlewares/limiteIntentos')
const { ipCliente } = require('../middlewares/limiteIntentos')
const { leerCookieSesion } = require('../sesion')

const statsRouter = express.Router()

// sendBeacon manda el cuerpo como text/plain: así no hace falta preflight
statsRouter.use(express.text({ type: 'text/plain', limit: '4kb' }))

// Una persona navegando genera unas decenas de avisos por hora: esto solo frena el abuso.
// Cuenta cada aviso al llegar, también los que luego se ignoran (bots, rutas no válidas) (#115)
const limiteStats = limiteIntentos({ prefijo: 'stats', maximo: 600, ventanaMs: 60 * 60 * 1000 })

// --- Utilidades ---------------------------------------------------------------------------

const ZONA = 'Europe/Madrid'
const formatoMadrid = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
})
const enMadrid = (momento = new Date()) => {
  const p = Object.fromEntries(formatoMadrid.formatToParts(momento).map((x) => [x.type, x.value]))
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) }
}

const leerCuerpo = (request) => {
  const { body } = request
  if (body && typeof body === 'object') return body
  if (typeof body !== 'string') return {}
  try {
    const datos = JSON.parse(body)
    return datos && typeof datos === 'object' ? datos : {}
  } catch {
    return {}
  }
}

// Claves de mapa seguras para MongoDB: sin «.» ni «$»
const clave = (texto) => String(texto).replace(/\./g, '·').replace(/\$/g, '')
const desclave = (texto) => String(texto).replace(/·/g, '.')

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|pagespeed|python|curl|wget|node-fetch|axios|go-http|java\//i
const esBot = (request) => {
  const ua = request.get('user-agent') || ''
  return !ua || BOTS.test(ua)
}

// Con la sesión del panel abierta es el propio autor: sus visitas no cuentan
const conSesion = (request) => {
  const token = leerCookieSesion(request)
  if (!token) return false
  try {
    return jwt.verify(token, process.env.SECRET).tipo === 'sesion'
  } catch {
    return false
  }
}

// Páginas públicas que se cuentan. Cualquier otra ruta (404, panel…) se ignora.
const PAGINAS = [
  [/^\/$/, 'inicio'],
  [/^\/series$/, 'series'],
  [/^\/series\/([^/]{1,300})$/, 'serie'],
  [/^\/series\/[^/]{1,300}\/([a-z0-9-]{1,100})$/, 'obra'],
  [/^\/autor$/, 'autor'],
  [/^\/articulos$/, 'articulos'],
  [/^\/eventos$/, 'eventos'],
  [/^\/criticas$/, 'criticas'],
  [/^\/privacidad$/, 'privacidad'],
  [/^\/contacto$/, 'contacto'],
  [/^\/eventos\/([a-z0-9-]{1,100})$/, 'evento'],
  [/^\/articulos\/([a-z0-9-]{1,100})$/, 'articulo'],
  [/^\/criticas\/([a-z0-9-]{1,100})$/, 'critica'],
]

// Las que tienen una página por elemento
const CON_SLUG = { obra: Obra, evento: Evento, articulo: Articulo, critica: Critica }

// Nombre de serie → id, para no consultar MongoDB en cada visita (las series cambian poco).
// Si no está, se recarga en el momento (como mucho cada 5 s): así una serie nueva cuenta enseguida.
const cacheSeries = { cargada: 0, porNombre: new Map() }
const cargarSeries = async () => {
  const series = await Serie.find({}, { name: 1 })
  cacheSeries.porNombre = new Map(series.map((s) => [s.name, s._id.toString()]))
  cacheSeries.cargada = Date.now()
}
const idDeSerie = async (nombre) => {
  const edad = Date.now() - cacheSeries.cargada
  if (edad > 60 * 1000 || (!cacheSeries.porNombre.has(nombre) && edad > 5 * 1000)) await cargarSeries()
  return cacheSeries.porNombre.get(nombre) || null
}

// Devuelve { ruta, tipo, refId } o null si no es una página pública que exista
const leerPagina = async (valor) => {
  if (typeof valor !== 'string' || valor.length > 400) return null
  const ruta = valor.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  for (const [patron, tipo] of PAGINAS) {
    const encontrada = ruta.match(patron)
    if (!encontrada) continue
    if (CON_SLUG[tipo]) {
      // Con el id y no con la dirección, que en una obra cambia si pasa a otra serie (#42)
      const slug = encontrada[1]
      const elemento = await CON_SLUG[tipo].exists({ $or: [{ slug }, ...(isValidObjectId(slug) ? [{ _id: slug }] : [])] })
      const id = elemento && String(elemento._id)
      return id ? { ruta: `${tipo}:${id}`, tipo, refId: id } : null
    }
    if (tipo !== 'serie') return { ruta, tipo }
    let nombre
    try {
      nombre = decodeURIComponent(encontrada[1])
    } catch {
      return null
    }
    // Solo series que existen: si no, cualquiera podría llenar la colección de rutas inventadas.
    // El id, y no el nombre, enlaza las visitas con la serie aunque luego se renombre.
    const refId = await idDeSerie(nombre)
    return refId ? { ruta: `/series/${encodeURIComponent(nombre)}`, tipo, refId } : null
  }
  return null
}

const FUENTES = [
  [/(^|\.)google\./, 'google'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/(^|\.)duckduckgo\.com$/, 'duckduckgo'],
  [/(^|\.)yahoo\./, 'yahoo'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp'],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'],
  [/(^|\.)linkedin\.com$/, 'linkedin'],
  [/(^|\.)pinterest\./, 'pinterest'],
]
const NOMBRES_UTM = { fb: 'facebook', ig: 'instagram', wa: 'whatsapp', twitter: 'x' }

// De dónde llega una visita: { fuente, dominio } (dominio solo para otras webs)
const leerOrigen = (referrer, utm) => {
  const campana = typeof utm === 'string' ? utm.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30) : ''
  let dominio = ''
  if (typeof referrer === 'string' && referrer) {
    try {
      dominio = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '').slice(0, 100)
    } catch {
      dominio = ''
    }
  }
  const conocida = FUENTES.find(([patron]) => patron.test(dominio))
  if (campana) return { fuente: NOMBRES_UTM[campana] || campana, dominio: conocida ? '' : dominio }
  if (!dominio) return { fuente: 'directo', dominio: '' }
  if (conocida) return { fuente: conocida[1], dominio: '' }
  return { fuente: 'otras webs', dominio }
}

const leerDispositivo = (ancho) => {
  const n = Number(ancho)
  if (!Number.isFinite(n) || n <= 0 || n > 20000) return 'desconocido'
  if (n < 768) return 'movil'
  if (n < 1024) return 'tablet'
  return 'escritorio'
}

const leerIdioma = (idioma) => {
  const codigo = typeof idioma === 'string' ? idioma.slice(0, 2).toLowerCase() : ''
  return /^[a-z]{2}$/.test(codigo) ? codigo : 'desconocido'
}

// País aproximado que pone Vercel a partir de la IP (que no se guarda)
const leerPais = (request) => {
  const pais = String(request.get('x-vercel-ip-country') || '').toUpperCase()
  return /^[A-Z]{2}$/.test(pais) ? pais : 'desconocido'
}

// Sal del día: aleatoria, guardada en MongoDB para que la compartan todas las instancias serverless
const cacheSal = { fecha: null, sal: null }
const salDelDia = async (fecha) => {
  if (cacheSal.fecha === fecha) return cacheSal.sal
  const doc = await conReintento(() => SalDiaria.findOneAndUpdate(
    { fecha },
    { $setOnInsert: { sal: crypto.randomBytes(32).toString('hex'), creado: new Date() } },
    { upsert: true, returnDocument: 'after' }
  ))
  Object.assign(cacheSal, { fecha, sal: doc.sal })
  return doc.sal
}

// Dos primeras visitas del día a la vez pueden chocar en el upsert (índice único): se repite una vez
const conReintento = async (operacion) => {
  try {
    return await operacion()
  } catch (error) {
    if (error.code !== 11000) throw error
    return operacion()
  }
}

const sumar = (filtro, inc, alCrear) => conReintento(() =>
  StatsDia.updateOne(filtro, { $inc: inc, $setOnInsert: alCrear }, { upsert: true })
)

// Lo común de /hit y /evento: ignorar sin dar pistas lo que no cuenta
const contable = (request) => !esBot(request) && !conSesion(request)

// --- Recogida (pública) -------------------------------------------------------------------

statsRouter.post('/hit', limiteStats, async (request, response, next) => {
  try {
    const datos = leerCuerpo(request)
    const pagina = contable(request) ? await leerPagina(datos.ruta) : null
    if (!pagina) return response.status(204).end()

    const { fecha, hora } = enMadrid()
    const sal = await salDelDia(fecha)
    const huella = crypto.createHash('sha256')
      .update(`${sal}|${ipCliente(request)}|${request.get('user-agent')}`)
      .digest('hex')
    const antes = await conReintento(() => VisitanteDia.findOneAndUpdate(
      { fecha, huella },
      { $addToSet: { rutas: pagina.ruta }, $setOnInsert: { creado: new Date() } },
      { upsert: true, returnDocument: 'before' }
    ))
    const nuevoEnLaWeb = !antes
    const nuevoEnLaPagina = !antes || !antes.rutas.includes(pagina.ruta)

    const inc = {
      vistas: 1,
      [`porDispositivo.${leerDispositivo(datos.ancho)}`]: 1,
      [`porPais.${leerPais(request)}`]: 1,
      [`porIdioma.${leerIdioma(datos.idioma)}`]: 1,
      [`porHora.${hora}`]: 1,
    }
    // El origen solo tiene sentido en la primera página de la visita, no al navegar dentro de la web
    if (!datos.interno) {
      const { fuente, dominio } = leerOrigen(datos.referrer, datos.utm)
      inc.entradas = 1
      inc[`porFuente.${clave(fuente)}`] = 1
      if (dominio) inc[`porReferrer.${clave(dominio)}`] = 1
    }

    await Promise.all([
      sumar({ fecha, ruta: '*' }, { ...inc, visitantesUnicos: nuevoEnLaWeb ? 1 : 0 }, { tipo: 'total' }),
      sumar(
        { fecha, ruta: pagina.ruta },
        { ...inc, visitantesUnicos: nuevoEnLaPagina ? 1 : 0 },
        { tipo: pagina.tipo, ...(pagina.refId ? { refId: pagina.refId } : {}) }
      ),
    ])
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

const EVENTOS = new Set(['tiempo', 'imagen_ampliada'])
const TIEMPO_MAXIMO_S = 30 * 60 // más de media hora en una página es una pestaña olvidada

statsRouter.post('/evento', limiteStats, async (request, response, next) => {
  try {
    const datos = leerCuerpo(request)
    const nombre = typeof datos.nombre === 'string' && EVENTOS.has(datos.nombre) ? datos.nombre : null
    const pagina = nombre && contable(request) ? await leerPagina(datos.ruta) : null
    if (!pagina) return response.status(204).end()

    const { fecha } = enMadrid()
    const alCrear = { tipo: pagina.tipo, ...(pagina.refId ? { refId: pagina.refId } : {}) }

    if (nombre === 'tiempo') {
      const segundos = Math.round(Number(datos.ms) / 1000)
      if (!Number.isFinite(segundos) || segundos < 1) return response.status(204).end()
      // Un tramo más de la misma visita (se volvió a la pestaña) suma tiempo, pero no otra muestra
      const inc = { tiempoTotal: Math.min(segundos, TIEMPO_MAXIMO_S), tiempoMuestras: datos.continua === true ? 0 : 1 }
      await Promise.all([sumar({ fecha, ruta: '*' }, inc, { tipo: 'total' }), sumar({ fecha, ruta: pagina.ruta }, inc, alCrear)])
      return response.status(204).end()
    }

    const inc = { [`eventos.${nombre}`]: 1 }
    const sumas = [sumar({ fecha, ruta: '*' }, inc, { tipo: 'total' }), sumar({ fecha, ruta: pagina.ruta }, inc, alCrear)]
    // Las fotos ampliadas también se cuentan por obra (ranking del dashboard). En la página de la
    // obra ya se han sumado; esto es para los avisos de una web abierta desde antes de #42.
    if (pagina.tipo !== 'obra' && nombre === 'imagen_ampliada' && isValidObjectId(datos.obraId) && await Obra.exists({ _id: datos.obraId })) {
      const id = String(datos.obraId)
      sumas.push(sumar({ fecha, ruta: `obra:${id}` }, inc, { tipo: 'obra', refId: id }))
    }
    await Promise.all(sumas)
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

// --- Lectura (con sesión, para el dashboard #64) --------------------------------------------

const FECHA = /^\d{4}-\d{2}-\d{2}$/
const diaSiguiente = (fecha) => {
  const d = new Date(`${fecha}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}
const restarDias = (fecha, dias) => {
  const d = new Date(`${fecha}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - dias)
  return d.toISOString().slice(0, 10)
}

// ?desde=AAAA-MM-DD&hasta=AAAA-MM-DD, ambos incluidos. Por defecto, los últimos 30 días.
const leerPeriodo = (request, response) => {
  const hoy = enMadrid().fecha
  const hasta = request.query.hasta ?? hoy
  const desde = request.query.desde ?? restarDias(hasta, 29)
  const valida = (f) => typeof f === 'string' && FECHA.test(f) && !Number.isNaN(Date.parse(`${f}T12:00:00Z`))
  if (!valida(desde) || !valida(hasta) || desde > hasta) {
    response.status(400).json({ error: 'El periodo no es válido: usa desde y hasta con el formato AAAA-MM-DD' })
    return null
  }
  if (Date.parse(hasta) - Date.parse(desde) > 3 * 366 * 24 * 60 * 60 * 1000) {
    response.status(400).json({ error: 'El periodo no puede pasar de tres años' })
    return null
  }
  return { desde, hasta }
}

const sumarMapa = (destino, mapa, conDesclave = false) => {
  for (const [k, v] of mapa instanceof Map ? mapa : Object.entries(mapa || {})) {
    const nombre = conDesclave ? desclave(k) : k
    destino[nombre] = (destino[nombre] || 0) + v
  }
  return destino
}
const ordenar = (mapa) => Object.fromEntries(Object.entries(mapa).sort((a, b) => b[1] - a[1]))
// La clave con más visitas de un mapa: { nombre, visitas } o null si está vacío
const principal = (mapa) => {
  const [mayor] = [...(mapa || [])].sort((a, b) => b[1] - a[1])
  return mayor ? { nombre: mayor[0], visitas: mayor[1] } : null
}
const diasDelPeriodo = ({ desde, hasta }) => {
  const dias = []
  for (let f = desde; f <= hasta; f = diaSiguiente(f)) dias.push(f)
  return dias
}
const media = (total, muestras) => (muestras ? Math.round(total / muestras) : 0)

// Lo que aparece a la vez en el resumen, en las series y en las obras
const acumular = (acumulado, doc) => {
  acumulado.vistas += doc.vistas || 0
  acumulado.visitantes += doc.visitantesUnicos || 0
  acumulado.entradas += doc.entradas || 0
  acumulado.tiempoTotal += doc.tiempoTotal || 0
  acumulado.tiempoMuestras += doc.tiempoMuestras || 0
  sumarMapa(acumulado.eventos, doc.eventos)
  return acumulado
}
const vacio = () => ({ vistas: 0, visitantes: 0, entradas: 0, tiempoTotal: 0, tiempoMuestras: 0, eventos: {} })
const publico = ({ tiempoTotal, tiempoMuestras, ...resto }) => ({ ...resto, tiempoMedio: media(tiempoTotal, tiempoMuestras) })

// Primer día con datos: antes de él no hay visitas que comparar ni que dibujar
const primerDiaConDatos = async () => {
  const primero = await StatsDia.findOne({ tipo: 'total' }, { fecha: 1 }).sort({ fecha: 1 })
  return primero?.fecha || null
}

statsRouter.get('/resumen', userExtractor, async (request, response, next) => {
  try {
    const periodo = leerPeriodo(request, response)
    if (!periodo) return
    const [docs, primerDia] = await Promise.all([
      StatsDia.find({ fecha: { $gte: periodo.desde, $lte: periodo.hasta }, tipo: { $ne: 'obra' } }),
      primerDiaConDatos(),
    ])

    const total = vacio()
    const mapas = { porFuente: {}, porReferrer: {}, porPais: {}, porDispositivo: {}, porIdioma: {} }
    const porHora = Array(24).fill(0)
    const porDia = new Map()
    const paginas = new Map()
    for (const doc of docs) {
      if (doc.ruta === '*') {
        acumular(total, doc)
        for (const nombre of Object.keys(mapas)) sumarMapa(mapas[nombre], doc[nombre], nombre === 'porReferrer')
        for (const [hora, n] of doc.porHora) porHora[Number(hora)] += n
        porDia.set(doc.fecha, {
          fecha: doc.fecha,
          vistas: doc.vistas,
          visitantes: doc.visitantesUnicos,
          entradas: doc.entradas,
          fuentePrincipal: principal(doc.porFuente), // de dónde vino cada pico
        })
      } else {
        const pagina = paginas.get(doc.ruta) || { ruta: doc.ruta, tipo: doc.tipo, refId: doc.refId, ...vacio() }
        paginas.set(doc.ruta, acumular(pagina, doc))
      }
    }

    // Todos los días del periodo, también los que no tuvieron visitas (para la gráfica)
    const dias = diasDelPeriodo(periodo).map((fecha) =>
      porDia.get(fecha) || { fecha, vistas: 0, visitantes: 0, entradas: 0, fuentePrincipal: null })
    // Lunes = 0 … domingo = 6
    const porDiaSemana = Array(7).fill(0)
    for (const d of dias) porDiaSemana[(new Date(`${d.fecha}T12:00:00Z`).getUTCDay() + 6) % 7] += d.vistas

    response.json({
      ...periodo,
      primerDia,
      // visitantes: suma de los únicos de cada día (quien vuelve otro día cuenta otra vez)
      ...publico(total),
      // tiempoMedio es por página; este, por visita completa (segundos)
      tiempoPorVisita: media(total.tiempoTotal, total.entradas),
      paginasPorVisita: total.entradas ? Math.round((total.vistas / total.entradas) * 10) / 10 : 0,
      porDia: dias,
      porDiaSemana,
      porHora,
      ...Object.fromEntries(Object.entries(mapas).map(([k, v]) => [k, ordenar(v)])),
      paginas: [...paginas.values()].map(publico).sort((a, b) => b.vistas - a.vistas),
    })
  } catch (error) {
    next(error)
  }
})

// Ranking de series: todas, también las que no tienen visitas, de más a menos vistas
statsRouter.get('/series', userExtractor, async (request, response, next) => {
  try {
    const periodo = leerPeriodo(request, response)
    if (!periodo) return
    const [series, docs] = await Promise.all([
      Serie.find({}, { name: 1, image: 1 }),
      StatsDia.find({ fecha: { $gte: periodo.desde, $lte: periodo.hasta }, tipo: 'serie' }),
    ])
    const porSerie = new Map(series.map((s) => [s._id.toString(), { id: s._id.toString(), name: s.name, image: s.image, ...vacio() }]))
    for (const doc of docs) if (porSerie.has(doc.refId)) acumular(porSerie.get(doc.refId), doc)
    response.json({ ...periodo, series: [...porSerie.values()].map(publico).sort((a, b) => b.vistas - a.vistas) })
  } catch (error) {
    next(error)
  }
})

// Ranking de obras por fotos ampliadas en el visor: todas, también las que no tienen ninguna
// (para ver cuáles destacar). `vistas` son las de su página (#42).
statsRouter.get('/obras', userExtractor, async (request, response, next) => {
  try {
    const periodo = leerPeriodo(request, response)
    if (!periodo) return
    const [obras, docs] = await Promise.all([
      Obra.find({}, { title: 1, images: { $slice: 1 }, serieId: 1 }).populate('serieId', { name: 1 }),
      StatsDia.find({ fecha: { $gte: periodo.desde, $lte: periodo.hasta }, tipo: 'obra' }),
    ])
    const porObra = new Map(obras.map((o) => [o._id.toString(), {
      id: o._id.toString(),
      title: o.title,
      image: o.images?.[0] || null,
      serie: o.serieId?.name || null,
      vistas: 0,
      imagenesAmpliadas: 0,
    }]))
    for (const doc of docs) {
      const obra = porObra.get(doc.refId)
      if (!obra) continue
      obra.vistas += doc.vistas || 0
      obra.imagenesAmpliadas += doc.eventos?.get('imagen_ampliada') || 0
    }
    response.json({ ...periodo, obras: [...porObra.values()].sort((a, b) => b.imagenesAmpliadas - a.imagenesAmpliadas) })
  } catch (error) {
    next(error)
  }
})

// Detalle de una obra: las visitas a su página (#42), sus fotos ampliadas día a día y las visitas
// de su serie y de dónde llegan
statsRouter.get('/obras/:id', userExtractor, async (request, response, next) => {
  try {
    const { id } = request.params
    if (!isValidObjectId(id)) return response.status(400).json({ error: 'El id de la obra no es válido' })
    const periodo = leerPeriodo(request, response)
    if (!periodo) return
    const obra = await Obra.findById(id, { title: 1, images: { $slice: 1 }, serieId: 1 }).populate('serieId', { name: 1 })
    if (!obra) return response.status(404).json({ error: 'La obra no existe' })

    const fecha = { $gte: periodo.desde, $lte: periodo.hasta }
    const serieId = obra.serieId?._id.toString()
    const [docsObra, docsSerie, primerDia] = await Promise.all([
      StatsDia.find({ fecha, tipo: 'obra', refId: obra._id.toString() }),
      serieId ? StatsDia.find({ fecha, tipo: 'serie', refId: serieId }) : [],
      primerDiaConDatos(),
    ])

    const ampliadas = new Map(docsObra.map((doc) => [doc.fecha, doc.eventos?.get('imagen_ampliada') || 0]))
    const porDia = diasDelPeriodo(periodo).map((dia) => ({ fecha: dia, imagenesAmpliadas: ampliadas.get(dia) || 0 }))
    const { vistas, tiempoMedio } = publico(docsObra.reduce(acumular, vacio()))
    const totalSerie = vacio()
    const porFuente = {}
    for (const doc of docsSerie) {
      acumular(totalSerie, doc)
      sumarMapa(porFuente, doc.porFuente)
    }

    response.json({
      ...periodo,
      primerDia,
      obra: { id: obra._id.toString(), title: obra.title, image: obra.images?.[0] || null },
      vistas,
      tiempoMedio,
      imagenesAmpliadas: porDia.reduce((suma, d) => suma + d.imagenesAmpliadas, 0),
      porDia,
      serie: serieId
        ? { id: serieId, name: obra.serieId.name, ...publico(totalSerie), porFuente: ordenar(porFuente) }
        : null,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = statsRouter
