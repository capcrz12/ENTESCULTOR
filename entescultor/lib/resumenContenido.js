import { rutaEntidad } from './entidades'
import { diasEntre, fechaEnMadrid, leerFechaEvento } from './fechas'

const MAX_ACTIVIDAD = 6

// Los documentos no guardan cuándo se crearon, pero los ids de MongoDB empiezan por esa hora
const momentoDeAlta = (id) => {
  const segundos = parseInt(String(id).slice(0, 8), 16)
  return Number.isFinite(segundos) ? new Date(segundos * 1000) : null
}

// Contadores, avisos, próximo evento y últimas altas para el inicio del panel (#64)
export const resumirContenido = ({ series, obras, articulos, eventos, criticas }) => {
  const hoy = fechaEnMadrid()

  const seriesConObras = new Set(obras.map((obra) => obra.serieId?.id || obra.serieId?._id || obra.serieId))
  const avisos = [
    {
      id: 'sin-serie',
      titulos: obras.filter((obra) => !obra.serieId).map((obra) => obra.title),
      texto: (n) => n === 1 ? 'obra sin serie: no se ve en la web' : 'obras sin serie: no se ven en la web',
      href: rutaEntidad('obras', 'sin-serie'),
      enlace: 'Asignar serie',
    },
    {
      id: 'sin-imagenes',
      titulos: obras.filter((obra) => !obra.images?.length).map((obra) => obra.title),
      texto: (n) => n === 1 ? 'obra sin imágenes' : 'obras sin imágenes',
      href: rutaEntidad('obras'),
      enlace: 'Añadir imágenes',
    },
    {
      id: 'series-vacias',
      titulos: series.filter((serie) => !seriesConObras.has(serie.id)).map((serie) => serie.name),
      texto: (n) => n === 1 ? 'serie sin obras' : 'series sin obras',
      href: rutaEntidad('obras', 'crear'),
      enlace: 'Crear obra',
    },
  ]
    .filter(({ titulos }) => titulos.length)
    .map(({ texto, ...aviso }) => ({ ...aviso, texto: `${aviso.titulos.length} ${texto(aviso.titulos.length)}` }))

  const [proximo] = eventos
    .map((evento) => ({ titulo: evento.title, fecha: leerFechaEvento(evento.fecha) }))
    .filter(({ fecha }) => fecha && fecha >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

  const actividad = [
    ...series.map((x) => ({ id: x.id, que: 'la serie', nombre: x.name })),
    ...obras.map((x) => ({ id: x.id, que: 'la obra', nombre: x.title })),
    ...articulos.map((x) => ({ id: x.id, que: 'el artículo', nombre: x.title })),
    ...eventos.map((x) => ({ id: x.id, que: 'el evento', nombre: x.title })),
    ...criticas.map((x) => ({ id: x.id, que: 'la crítica de', nombre: x.autor })),
  ]
    .map((x) => ({ ...x, momento: momentoDeAlta(x.id) }))
    .filter(({ momento }) => momento)
    .sort((a, b) => b.momento - a.momento)
    .slice(0, MAX_ACTIVIDAD)
    .map(({ momento, ...x }) => {
      const fecha = fechaEnMadrid(momento)
      return { ...x, fecha, dias: diasEntre(fecha, hoy) }
    })

  return {
    contadores: [
      { nombre: 'Obras', total: obras.length, href: rutaEntidad('obras') },
      { nombre: 'Series', total: series.length, href: rutaEntidad('series') },
      { nombre: 'Artículos', total: articulos.length, href: rutaEntidad('articulos') },
      { nombre: 'Eventos', total: eventos.length, href: rutaEntidad('eventos') },
      { nombre: 'Críticas', total: criticas.length, href: rutaEntidad('criticas') },
    ],
    avisos,
    proximoEvento: proximo ? { ...proximo, dias: diasEntre(hoy, proximo.fecha) } : null,
    actividad,
  }
}
