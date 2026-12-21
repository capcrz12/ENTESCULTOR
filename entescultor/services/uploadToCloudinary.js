import axios from 'axios'
import { getToken } from './token'

// Sube una imagen directamente a Cloudinary con una firma que genera el backend (#30).
// El backend decide el public_id (único, #31), así que dos archivos con el mismo nombre
// no se pisan. Devuelve la URL de la imagen subida y lanza un error si algo falla.
export const uploadToCloudinary = async (file, folder) => {
  const { data: firma } = await axios.post(
    `${process.env.NEXT_PUBLIC_API_URL}/api/uploads/signature`,
    { carpeta: folder, nombre: file.name },
    { headers: { Authorization: getToken() } }
  )

  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', firma.apiKey)
  formData.append('timestamp', firma.timestamp)
  formData.append('signature', firma.signature)
  formData.append('folder', firma.folder)
  formData.append('public_id', firma.public_id)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${firma.cloudName}/image/upload`,
    { method: 'POST', body: formData }
  ).catch((error) => {
    console.error('Error uploading to Cloudinary:', error)
    throw new Error('No se ha podido subir la imagen a Cloudinary')
  })

  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.secure_url) {
    const detalle = data?.error?.message ? `: ${data.error.message}` : ''
    throw new Error(`No se ha podido subir la imagen a Cloudinary${detalle}`)
  }
  return data.secure_url
}

// Para una imagen de un formulario: si es un archivo lo sube y devuelve su URL;
// si ya es una URL (la imagen actual) la devuelve tal cual; si no hay imagen, ''.
export const subirImagen = async (imagen, folder) => {
  if (typeof imagen === 'string') return imagen
  if (typeof Blob !== 'undefined' && imagen instanceof Blob) return uploadToCloudinary(imagen, folder)
  return ''
}

// Para un input con varios archivos (FileList o array): las sube en orden y devuelve sus URLs
export const subirImagenes = async (imagenes, folder) => {
  const urls = []
  for (const imagen of Array.from(imagenes ?? [])) {
    const url = await subirImagen(imagen, folder)
    if (url) urls.push(url)
  }
  return urls
}
