import { idSerie } from './datosPanel'
import { mayuscula, rutaEntidad } from './entidades'
import { diasEntre, fechaEnMadrid, leerFechaEvento } from './fechas'

const MAX_ACTIVIDAD = 6

// Los documentos no guardan cuándo se crearon, pero los ids de MongoDB empiezan por esa hora
const momentoDeAlta = (id) => {
  const segundos = parseInt(String(id).slice(0, 8), 16)
  return Number.isFinite(segundos) ? new Date(segundos * 1000) : null
}

// Contadores, pendientes, próximo evento y últimas altas para el inicio del panel (#64)
export const resumirContenido = ({ series, obras, articulos, eventos, criticas }) => {
  const hoy = fechaEnMadrid()

  // Lo que falta por completar, con el enlace a la ficha donde se arregla
  const sonUno = ({ alto, ancho, largo }) => [alto, ancho, largo].every((medida) => medida === 1)
  const conObras = new Set(obras.map(idSerie))
  const pendientes = [
    ...obras.filter((obra) => !idSerie(obra)).map((obra) => ['obras', obra.id, obra.title, 'No se ve en la web: le falta la serie']),
    ...obras.filter((obra) => !obra.images?.length).map((obra) => ['obras', obra.id, obra.title, 'No tiene ninguna foto']),
    ...obras.filter(sonUno).map((obra) => ['obras', obra.id, obra.title, 'Tiene medidas de 1 × 1 × 1 cm']),
    ...series.filter((serie) => !conObras.has(serie.id)).map((serie) => ['series', serie.id, serie.name, 'La serie todavía no tiene obras']),
  ].map(([entidad, id, nombre, falta]) => ({ clave: `${id} ${falta}`, nombre: mayuscula(nombre), falta, href: rutaEntidad(entidad, id) }))

  const [proximo] = eventos
    .map((evento) => ({ id: evento.id, titulo: evento.title, fecha: leerFechaEvento(evento.fecha) }))
    .filter(({ fecha }) => fecha && fecha >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

  const actividad = [
    ...series.map((x) => ({ id: x.id, href: rutaEntidad('series', x.id), que: 'la serie', nombre: x.name })),
    ...obras.map((x) => ({ id: x.id, href: rutaEntidad('obras', x.id), que: 'la obra', nombre: x.title })),
    ...articulos.map((x) => ({ id: x.id, href: rutaEntidad('articulos', x.id), que: 'el artículo', nombre: x.title })),
    ...eventos.map((x) => ({ id: x.id, href: rutaEntidad('eventos', x.id), que: 'el evento', nombre: x.title })),
    ...criticas.map((x) => ({ id: x.id, href: rutaEntidad('criticas', x.id), que: 'la crítica de', nombre: x.autor })),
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
    pendientes,
    proximoEvento: proximo ? { ...proximo, dias: diasEntre(hoy, proximo.fecha) } : null,
    actividad,
  }
}
