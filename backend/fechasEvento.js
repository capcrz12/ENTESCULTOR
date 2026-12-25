// Las fechas de un evento son textos «DD/MM/AAAA». `fecha` es el primer día y admite otras formas («1993»),
// porque así se guardaron algunas; `fechaFin` (#53), solo si dura más de un día, es siempre una fecha completa.

// Devuelve 'AAAA-MM-DD', que se puede comparar como texto, o null si no es un día que exista
const leerFecha = (texto) => {
  const partes = /^\s*(\d{1,2})[/-](\d{1,2})[/-](\d{4})\s*$/.exec(texto ?? '')
  if (!partes) return null
  const fecha = `${partes[3]}-${partes[2].padStart(2, '0')}-${partes[1].padStart(2, '0')}`
  const dia = new Date(`${fecha}T12:00:00Z`)
  // Un 31 de febrero pasaría a marzo: ya no coincide con lo que se ha escrito
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha ? fecha : null
}

// Se comprueba en el controlador y no en el esquema porque al editar puede llegar solo una de las dos
const errorFechas = ({ fecha, fechaFin }) => {
  if (fechaFin == null || fechaFin === '') return null
  const fin = leerFecha(fechaFin)
  if (!fin) return 'La fecha de fin tiene que ser un día, como 30/04/2027'
  const inicio = leerFecha(fecha)
  if (!inicio) return 'Para poner la fecha de fin hace falta el día en que empieza'
  return fin < inicio ? 'La fecha de fin no puede ser anterior a la de inicio' : null
}

module.exports = { errorFechas }
