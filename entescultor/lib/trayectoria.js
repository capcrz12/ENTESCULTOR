import { anioDe, ordenarPorFecha } from './datosPanel'
import { mayuscula, rutaEntrada } from './entidades'
import { enCache } from './etiquetas'
import { fechaDiaMes, leerFechaEvento } from './fechas'
import { textoPeriodo } from './periodo'
import { API_URL } from '@/services/api'

// La trayectoria del autor (#54): los hitos más los eventos y artículos marcados con `enTrayectoria`, de lo
// más reciente a lo más antiguo. Cada elemento lleva su `entidad` y el año o periodo en que se agrupa.
export const juntarTrayectoria = (hitos, eventos, articulos) => {
  const de = (entidad, elementos) => elementos.map((elemento) => ({ ...elemento, entidad }))
  const marcados = [...de('eventos', eventos), ...de('articulos', articulos)].filter(({ enTrayectoria }) => enTrayectoria)
  return ordenarPorFecha([...marcados, ...de('trayectoria', hitos)])
    .map((elemento) => ({ ...elemento, periodo: textoPeriodo(elemento) || anioDe(elemento) }))
}

const leer = async (entidad) => {
  const res = await fetch(`${API_URL}/api/${entidad}`, enCache(entidad))
  // La web y el backend se despliegan a la vez: si la web se compila antes de que el backend tenga esta ruta,
  // sale sin hitos en vez de no compilar. Al guardar uno en el panel se actualiza.
  if (res.status === 404 && entidad === 'trayectoria') return []
  if (!res.ok) throw new Error(`Error ${res.status} al cargar ${entidad}`)
  return res.json()
}

// La que se ve en la página del autor. Falla si la API falla.
// - ruta: la página del evento o del artículo; un hito no tiene.
// - detalle: el día, o la descripción del hito.
export const cargarTrayectoria = async () => {
  const todo = juntarTrayectoria(...await Promise.all(['trayectoria', 'eventos', 'articulos'].map(leer)))
  return todo.map((elemento) => {
    const esHito = elemento.entidad === 'trayectoria'
    const fecha = leerFechaEvento(elemento.fecha)
    return {
      id: elemento.id,
      periodo: elemento.periodo,
      titulo: mayuscula(elemento.title.trim()),
      ruta: esHito ? null : rutaEntrada(elemento.entidad, elemento),
      detalle: esHito ? elemento.descripcion : fecha && fechaDiaMes(fecha),
      foto: elemento.images?.[0] || elemento.image,
    }
  })
}
