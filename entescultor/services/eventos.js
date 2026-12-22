import axios from 'axios'
import { API_URL } from './api'

export const getAllEventos = () => {
  return fetch(`${API_URL}/api/eventos`, { cache: 'no-store' })
    .then(res => res.json())
}

// Las fotos ya están subidas a Cloudinary (uploadToCloudinary.js): aquí van sus URLs (#30)
export const createEvento = (datos) => {
  return axios
    .post(`${API_URL}/api/eventos`, datos)
    .then((response) => response.data)
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateEvento = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/eventos/${id}`, cambios)
    .then((response) => response.data)
}

export const deleteEvento = (id) => {
  return axios
    .delete(`${API_URL}/api/eventos/${id}`)
    .then((response) => response.data)
}
