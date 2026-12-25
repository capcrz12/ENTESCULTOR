import { anioDe, ordenarPorFecha } from './datosPanel'
import { ENTIDADES, mayuscula, rutaEntrada } from './entidades'
import { enCache } from './etiquetas'
import { fechaCompleta, fechaDiaMes, fechaEnMadrid, fechaRango, leerFechaEvento } from './fechas'
import { API_URL } from '@/services/api'

// Artículos, eventos y críticas en la web (#83): son la misma vista, una lista por años y una página
// por entrada. Aquí se convierten a una forma común; los componentes están en components/entradas.

// - lema: la entradilla de la lista, que es también su descripción para los buscadores.
// - texto y enlace: los campos del modelo donde están (el título lo dice ENTIDADES).
export const SECCIONES = {
  eventos: { lema: 'Exposiciones, presentaciones y otros actos.', texto: 'nota', enlace: 'enlace' },
  articulos: { lema: 'Lo que ha publicado la prensa sobre el escultor y sus exposiciones.', texto: 'texto', enlace: 'url' },
  criticas: { lema: 'Textos de críticos y artistas sobre su obra.', texto: 'texto' },
}

// Algún artículo lleva dos direcciones en el mismo campo
const leerEnlaces = (texto = '') => texto.split(/\s+/).flatMap((url) => {
  try {
    const { protocol, hostname } = new URL(url)
    return /^https?:$/.test(protocol) ? [{ url, medio: hostname.replace(/^www\./, '') }] : []
  } catch {
    return []
  }
})

const aEntrada = (seccion) => (elemento) => {
  const { texto, enlace } = SECCIONES[seccion]
  const fecha = leerFechaEvento(elemento.fecha)
  // Solo los eventos pueden durar más de un día (#53)
  const ultimoDia = leerFechaEvento(elemento.fechaFin)
  const fin = fecha && ultimoDia > fecha ? ultimoDia : fecha
  const anio = anioDe(elemento)
  return {
    id: elemento.id,
    clave: elemento.slug || elemento.id, // el final de su dirección
    ruta: rutaEntrada(seccion, elemento),
    titulo: mayuscula(elemento[ENTIDADES[seccion].titulo].trim()),
    anio,
    // La fecha es un texto libre: si no se entiende, se enseña como está
    diaMes: fecha ? fechaDiaMes(fecha) : elemento.fecha === anio ? '' : elemento.fecha,
    fecha: fecha ? (fin > fecha ? fechaRango(fecha, fin) : fechaCompleta(fecha)) : elemento.fecha,
    // El primer día y el último, para comparar ('AAAA-MM-DD'), o null si la fecha no se entiende
    inicio: fecha,
    fin,
    lugar: elemento.lugar,
    horario: elemento.horario,
    texto: (elemento[texto] || '').trim(),
    fotos: elemento.images || (elemento.image ? [elemento.image] : []),
    enlaces: leerEnlaces(elemento[enlace]),
    video: seccion === 'eventos' && elemento.url?.trim() ? elemento.url.trim() : null,
    actualizada: elemento.updatedAt,
  }
}

// La búsqueda del lugar en Google Maps (#53). No necesita clave.
export const enlaceMapa = (lugar) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugar)}`

// Todas las de una sección, de la más reciente a la más antigua. Falla si la API falla.
// `opciones`, para el fetch: la portada pone un tiempo máximo
export const cargarEntradas = async (seccion, opciones) => {
  const res = await fetch(`${API_URL}/api/${seccion}`, { ...enCache(seccion), ...opciones })
  if (!res.ok) throw new Error(`Error ${res.status} al cargar ${seccion}`)
  return ordenarPorFecha(await res.json()).map(aEntrada(seccion))
}

// Los eventos que no han terminado (#53), empezando por el que empieza antes. El último día aún cuentan.
export const eventosProximos = (eventos) => {
  const hoy = fechaEnMadrid()
  return eventos.filter(({ fin }) => fin && fin >= hoy).reverse()
}

export const parrafos = (texto) => texto.replace(/\r/g, '').split(/\n\s*\n/).map((parrafo) => parrafo.trim()).filter(Boolean)
