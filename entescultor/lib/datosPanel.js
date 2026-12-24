import { leerFechaEvento } from './fechas'
import { textoPeriodo } from './periodo'

// Lee del backend todos los elementos de una sección, desde el servidor. A diferencia de los
// servicios de la web pública, si falla lanza un error: el panel no debe parecer vacío (#24).
export const cargarEntidad = async (entidad) => {
  const respuesta = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/${entidad}`, { cache: 'no-store' })
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar ${entidad}`)
  return respuesta.json()
}

export const idSerie = (obra) => obra.serieId?.id ?? obra.serieId ?? ''

// Orden de las listas del panel. Las obras van por series, con las que no tienen serie primero;
// lo que lleva fecha, de lo más reciente a lo más antiguo.
export const ordenarObras = (obras, series) => {
  const puesto = new Map(series.map((serie, i) => [serie.id, i]))
  return [...obras].sort((a, b) => (puesto.get(idSerie(a)) ?? -1) - (puesto.get(idSerie(b)) ?? -1))
}

// La fecha es un texto libre: casi siempre 'DD/MM/AAAA', a veces solo el año. Los hitos (#54) no la tienen: llevan un periodo
const claveFecha = (elemento) =>
  leerFechaEvento(elemento.fecha) || /\d{4}/.exec(elemento.fecha || '')?.[0] || textoPeriodo(elemento)
export const anioDe = (elemento) => claveFecha(elemento).slice(0, 4)
export const ordenarPorFecha = (elementos) =>
  [...elementos].sort((a, b) => claveFecha(b).localeCompare(claveFecha(a)))
