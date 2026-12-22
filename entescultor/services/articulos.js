import axios from 'axios'
import { API_URL } from './api'

export const getAllArticulos = () => {
  return fetch(`${API_URL}/api/articulos`, { cache: 'no-store' })
    .then(res => res.json())
}

// Las fotos ya están subidas a Cloudinary (uploadToCloudinary.js): aquí van sus URLs (#30)
export const createArticulo = (datos) => {
  return axios
    .post(`${API_URL}/api/articulos`, { ...datos, titulo: datos.title })
    .then((response) => response.data)
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateArticulo = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/articulos/${id}`, cambios)
    .then((response) => response.data)
}

export const deleteArticulo = (id) => {
  return axios
    .delete(`${API_URL}/api/articulos/${id}`)
    .then((response) => response.data)
}
