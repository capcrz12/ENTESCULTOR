// Convierte un error de axios, fetch o Cloudinary en un texto legible para el panel
export const mensajeError = (error) => {
  if (!error) return 'Error desconocido'

  const respuesta = error.response
  if (respuesta) {
    const { status, data } = respuesta
    if (data && typeof data === 'object' && data.error) return data.error
    if (typeof data === 'string' && data.trim() !== '' && data.length < 200) return data
    if (status === 401) return 'Sesión no válida o caducada. Vuelve a iniciar sesión'
    if (status === 404) return 'No se ha encontrado el elemento'
    if (status === 413) return 'El archivo es demasiado grande'
    if (status >= 500) return 'Error en el servidor. Inténtalo de nuevo más tarde'
    return `Error ${status}`
  }

  if (error.request) return 'No se ha podido conectar con el servidor'
  return error.message || 'Error desconocido'
}
