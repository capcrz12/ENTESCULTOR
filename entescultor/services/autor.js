import axios from 'axios'
import { API_URL } from './api'
import { subirImagen } from './uploadToCloudinary'


export const getAutor = () => {
  return fetch(`${API_URL}/api/autor`, { cache: 'no-store' })
    .then(res => res.json())
}

export const createTextoAutor = ({ texto }) => {

  return axios
    .post(`${API_URL}/api/autor`, { texto })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putImageAutor = async ({ image }) => {

  const urlImagen = await subirImagen(image, 'autor')

  return axios
    .put(`${API_URL}/api/autor/image`, { image: urlImagen })
    .then((response) => {
      const { data } = response
      return data
    })
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateAutor = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/autor/${id}`, cambios)
    .then((response) => response.data)
}

// Compatibilidad con el formulario actual del panel (se quitará con el nuevo panel)
export const putAutor = ({ texto, id }) => updateAutor(id, { texto })
