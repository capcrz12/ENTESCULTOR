import axios from 'axios'
import { API_URL } from './api'
import { subirImagen } from './uploadToCloudinary'


// La imagen se sube antes a Cloudinary y se envía su URL (#30)
export const createSerie = async ({ name, image }) => {
  const urlImagen = await subirImagen(image, 'series')

  return axios
    .post(`${API_URL}/api/series`, { name, image: urlImagen })
    .then((response) => response.data)
    .catch((error) => {
      console.error('Error creating serie:', error)
      throw error
    })
}

export const putImageSerie = ({ image, id }) => {
  return axios
    .put(
      `${API_URL}/api/series/image/${id}`,
      { image })
    .then((response) => {
      const { data } = response
      return data
    })
}
export const getAllSeries = async () => {
  try {
    const response = await fetch(
      `${API_URL}/api/series`,
      { cache: 'no-store' }
    )
    if (!response.ok) {
      throw new Error('No se ha podido completar la petición')
    }
    return await response.json()
  } catch (error) {
    console.error('Fetch error:', error)
    return []
  }
}
// export const getAllSeries = () => {
//   return fetch(`${API_URL}/api/series`)
//     .then(res => res.json())
// }

export const deleteSerie = ({ id }) => {
  return axios
    .delete(`${API_URL}/api/series/${id}`)
    .then((response) => {
      const { data } = response
      return data
    })
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateSerie = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/series/${id}`, cambios)
    .then((response) => response.data)
}

// Compatibilidad con los formularios actuales del panel (se quitarán con el nuevo panel)
export const putTitleSerie = ({ name, id }) => updateSerie(id, { name })
