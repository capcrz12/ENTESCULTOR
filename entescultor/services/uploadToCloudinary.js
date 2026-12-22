import axios from 'axios'
import { API_URL } from './api'
import { prepararFoto } from '@/lib/prepararFoto'

// Comprime una imagen (#37) y la sube directamente a Cloudinary con una firma que genera el
// backend (#30). El backend decide el public_id (único, #31), así que dos archivos con el mismo
// nombre no se pisan. Devuelve la URL de la imagen subida y lanza un error si algo falla.
// - alAvanzar(parte): lo que va subido, de 0 a 1
export const uploadToCloudinary = async (file, folder, alAvanzar) => {
  const foto = await prepararFoto(file)
  const { data: firma } = await axios.post(
    `${API_URL}/api/uploads/signature`,
    { carpeta: folder, nombre: file.name }
  )

  const formData = new FormData()
  formData.append('file', foto, file.name)
  formData.append('api_key', firma.apiKey)
  formData.append('timestamp', firma.timestamp)
  formData.append('signature', firma.signature)
  formData.append('folder', firma.folder)
  formData.append('public_id', firma.public_id)

  try {
    const { data } = await axios.post(
      `https://api.cloudinary.com/v1_1/${firma.cloudName}/image/upload`,
      formData,
      { onUploadProgress: ({ loaded, total }) => total && alAvanzar?.(loaded / total) }
    )
    if (!data?.secure_url) throw new Error('Respuesta sin URL')
    return data.secure_url
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error)
    const detalle = error.response?.data?.error?.message
    throw new Error(`No se ha podido subir la foto «${file.name}»${detalle ? `: ${detalle}` : '. Comprueba la conexión e inténtalo de nuevo.'}`)
  }
}
