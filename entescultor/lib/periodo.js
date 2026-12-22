// Fecha de ejecución de una obra (#82). El backend guarda dos números (anioInicio y anioFin, este
// solo si llevó más de un año); en la ficha del panel y en la web es un texto: «1998» o «1997–1998».
const PRIMER_ANIO = 1900
const PERIODO = /^(\d{4})(?:\s*(?:[-–—/]|al?\s)\s*(\d{4}))?$/i

export const textoPeriodo = ({ anioInicio, anioFin }) => {
  if (!anioInicio) return ''
  return anioFin && anioFin !== anioInicio ? `${anioInicio}–${anioFin}` : String(anioInicio)
}

// Lo que se escribe en el campo «Año»: { anioInicio, anioFin } o, si no vale, { error }
export const leerPeriodo = (texto) => {
  if (!texto.trim()) return { anioInicio: null, anioFin: null }
  const partes = PERIODO.exec(texto.trim())
  if (!partes) return { error: 'Escribe un año, como 1998, o un periodo, como 1997–1998.' }

  const anioInicio = Number(partes[1])
  const anioFin = partes[2] ? Number(partes[2]) : null
  const actual = new Date().getFullYear()
  if ([anioInicio, anioFin ?? anioInicio].some((anio) => anio < PRIMER_ANIO || anio > actual)) {
    return { error: `El año tiene que estar entre ${PRIMER_ANIO} y ${actual}.` }
  }
  if (anioFin !== null && anioFin < anioInicio) return { error: 'El segundo año no puede ser anterior al primero.' }
  return { anioInicio, anioFin: anioFin === anioInicio ? null : anioFin }
}
