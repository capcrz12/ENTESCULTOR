// Un año o un periodo de una obra (#82) o de un hito de la trayectoria (#54): `anioInicio` y, solo si duró
// más de un año, `anioFin`.

// Para el esquema: un entero desde 1900 hasta el año actual
const anio = {
  type: Number,
  validate: {
    validator: (valor) => valor == null || (Number.isInteger(valor) && valor >= 1900 && valor <= new Date().getFullYear()),
    message: () => `El año tiene que estar entre 1900 y ${new Date().getFullYear()}`,
  },
}

// Los dos años tienen que ir en orden. Se comprueba en el controlador y no en el esquema porque al
// editar puede llegar solo uno de los dos
const errorPeriodo = ({ anioInicio, anioFin }) => {
  if (anioFin == null || anioFin === '') return null
  if (anioInicio == null || anioInicio === '') return 'Falta el año de inicio'
  return Number(anioFin) < Number(anioInicio) ? 'El año de fin no puede ser anterior al de inicio' : null
}

module.exports = { anio, errorPeriodo }
