import axios from 'axios'
import { API_URL } from './api'

export const getAllCriticas = () => {
  return fetch(`${API_URL}/api/criticas`, { cache: 'no-store' })
    .then(res => res.json())
}

// Las fotos ya están subidas a Cloudinary (uploadToCloudinary.js): aquí van sus URLs (#30)
export const createCritica = (datos) => {
  return axios
    .post(`${API_URL}/api/criticas`, datos)
    .then((response) => response.data)
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateCritica = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/criticas/${id}`, cambios)
    .then((response) => response.data)
}

export const deleteCritica = (id) => {
  return axios
    .delete(`${API_URL}/api/criticas/${id}`)
    .then((response) => response.data)
}
