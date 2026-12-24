import { anioDe, ordenarPorFecha } from './datosPanel'
import { textoPeriodo } from './periodo'

// La trayectoria del autor (#54): los hitos más los eventos y artículos marcados con `enTrayectoria`, de lo
// más reciente a lo más antiguo. Cada elemento lleva su `entidad` y el año o periodo en que se agrupa.
export const juntarTrayectoria = (hitos, eventos, articulos) => {
  const de = (entidad, elementos) => elementos.map((elemento) => ({ ...elemento, entidad }))
  const marcados = [...de('eventos', eventos), ...de('articulos', articulos)].filter(({ enTrayectoria }) => enTrayectoria)
  return ordenarPorFecha([...marcados, ...de('trayectoria', hitos)])
    .map((elemento) => ({ ...elemento, periodo: textoPeriodo(elemento) || anioDe(elemento) }))
}
