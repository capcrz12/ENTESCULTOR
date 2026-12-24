import axios from 'axios'
import { API_URL } from './api'

// Hitos de la trayectoria del autor (#54). La foto ya está subida a Cloudinary: aquí va su URL (#30)
export const createHito = (datos) => {
  return axios
    .post(`${API_URL}/api/trayectoria`, datos)
    .then((response) => response.data)
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateHito = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/trayectoria/${id}`, cambios)
    .then((response) => response.data)
}

export const deleteHito = (id) => {
  return axios
    .delete(`${API_URL}/api/trayectoria/${id}`)
    .then((response) => response.data)
}
