import axios from 'axios'
import { API_URL } from './api'

export const getAutor = () => {
  return fetch(`${API_URL}/api/autor`, { cache: 'no-store' })
    .then(res => res.json())
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateAutor = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/autor/${id}`, cambios)
    .then((response) => response.data)
}
