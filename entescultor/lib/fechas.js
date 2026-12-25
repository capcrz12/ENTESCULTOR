// Fechas del panel (#64), como texto 'AAAA-MM-DD' en hora de Madrid, igual que las guarda la analítica
const formatoMadrid = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'
})
export const fechaEnMadrid = (momento = new Date()) => formatoMadrid.format(momento)

// A mediodía UTC, para que sumar días no dependa de los cambios de hora
const aDate = (fecha) => new Date(`${fecha}T12:00:00Z`)

export const sumarDias = (fecha, dias) => {
  const d = aDate(fecha)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}
export const diasEntre = (desde, hasta) => Math.round((aDate(hasta) - aDate(desde)) / (24 * 60 * 60 * 1000))

// Lunes = 0 … domingo = 6
export const diaSemana = (fecha) => (aDate(fecha).getUTCDay() + 6) % 7

const formatos = {
  mes: new Intl.DateTimeFormat('es', { month: 'long', timeZone: 'UTC' }),
  corta: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
  diaMes: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'UTC' }),
  larga: new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }),
  completa: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
}
export const fechaDiaMes = (fecha) => formatos.diaMes.format(aDate(fecha))
export const fechaCorta = (fecha) => formatos.corta.format(aDate(fecha))
export const fechaLarga = (fecha) => formatos.larga.format(aDate(fecha))
export const fechaCompleta = (fecha) => formatos.completa.format(aDate(fecha))

// «marzo»
export const mesDe = (fecha) => formatos.mes.format(aDate(fecha))

// «Del 20 de marzo al 30 de abril de 2027»
export const fechaRango = (desde, hasta) => {
  const inicio = desde.slice(0, 4) === hasta.slice(0, 4) ? fechaDiaMes(desde) : fechaCompleta(desde)
  return `Del ${inicio} al ${fechaCompleta(hasta)}`
}

// Los eventos guardan la fecha como 'DD/MM/AAAA'. Devuelve 'AAAA-MM-DD' o null si no se entiende
export const leerFechaEvento = (texto) => {
  const partes = String(texto || '').match(/^\s*(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
  if (!partes) return null
  const fecha = `${partes[3]}-${partes[2].padStart(2, '0')}-${partes[1].padStart(2, '0')}`
  const d = aDate(fecha)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha ? fecha : null
}
