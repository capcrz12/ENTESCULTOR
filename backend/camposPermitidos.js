// PUT /:id unificado (#33): cada entidad se edita con un único endpoint que acepta un objeto
// parcial. Solo se cambian los campos de la lista blanca que vienen en el cuerpo; el resto se
// ignora. Las imágenes tienen sus propios endpoints (subir, quitar), porque borran de Cloudinary.

// Devuelve solo los campos permitidos que trae el cuerpo
const elegirCampos = (cuerpo, permitidos) => {
  const cambios = {}
  if (!cuerpo || typeof cuerpo !== 'object') return cambios
  for (const campo of permitidos) {
    if (Object.prototype.hasOwnProperty.call(cuerpo, campo) && cuerpo[campo] !== undefined) {
      cambios[campo] = cuerpo[campo]
    }
  }
  return cambios
}

const sinCambios = (response, permitidos) =>
  response.status(400).json({ error: `No hay ningún campo que cambiar. Se pueden cambiar: ${permitidos.join(', ')}` })

const noEncontrado = (response) => response.status(404).json({ error: 'No se ha encontrado el elemento' })

// Manejador de PUT /:id para las entidades sin lógica extra: valida con el esquema del modelo
const actualizarConCampos = (Modelo, permitidos) => async (request, response, next) => {
  const cambios = elegirCampos(request.body, permitidos)
  if (Object.keys(cambios).length === 0) return sinCambios(response, permitidos)

  try {
    const result = await Modelo.findByIdAndUpdate(request.params.id, cambios, {
      returnDocument: 'after',
      runValidators: true,
    })
    if (!result) return noEncontrado(response)
    response.json(result)
  } catch (err) {
    next(err)
  }
}

module.exports = { elegirCampos, sinCambios, noEncontrado, actualizarConCampos }
