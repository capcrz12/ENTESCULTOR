const deleteImage = require('./controllers/deleteImage')
const { esImagenPropia } = require('./cloudinaryConfig')

// PUT /:id unificado (#33): cada entidad se edita con un único endpoint que acepta un objeto
// parcial. Solo se cambian los campos de la lista blanca que vienen en el cuerpo; el resto se
// ignora. Las fotos van en `images` (la lista completa en su orden, con la portada primero) o en
// `image`: el panel sube antes las nuevas a Cloudinary (#30) y las que se quitan se borran de allí.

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

// Una lista de fotos solo puede llevar imágenes nuestras o que ya tuviera el elemento
const fotosNoValidas = (fotos, actuales) =>
  !Array.isArray(fotos) || !fotos.every((foto) => esImagenPropia(foto) || actuales.includes(foto))

// Manejador de PUT /:id para las entidades sin lógica extra: valida con el esquema del modelo.
// `comprobar(actual, cambios)`, opcional, devuelve el error de lo que el esquema no puede mirar.
const actualizarConCampos = (Modelo, permitidos, comprobar) => async (request, response, next) => {
  const cambios = elegirCampos(request.body, permitidos)
  if (Object.keys(cambios).length === 0) return sinCambios(response, permitidos)

  const campo = ['images', 'image'].find((nombre) => nombre in cambios)

  try {
    let anteriores = []
    const actual = (campo || comprobar) && await Modelo.findById(request.params.id)
    if (actual === null) return noEncontrado(response)

    const error = comprobar?.(actual, cambios)
    if (error) return response.status(400).json({ error })

    if (campo) {
      anteriores = [].concat(actual[campo] || [])
      const nuevas = campo === 'image' ? [cambios.image].filter((foto) => foto !== '') : cambios.images
      if (fotosNoValidas(nuevas, anteriores)) return response.status(400).json({ error: 'Imagen no válida' })
    }

    const result = await Modelo.findByIdAndUpdate(request.params.id, cambios, {
      returnDocument: 'after',
      runValidators: true,
    })
    if (!result) return noEncontrado(response)

    // Solo se borra de Cloudinary si ningún otro documento usa la foto
    for (const foto of anteriores) {
      if (![].concat(result[campo]).includes(foto) && !(await Modelo.exists({ [campo]: foto }))) await deleteImage(foto)
    }
    response.json(result)
  } catch (err) {
    next(err)
  }
}

module.exports = { elegirCampos, sinCambios, noEncontrado, fotosNoValidas, actualizarConCampos }
