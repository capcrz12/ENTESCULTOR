import axios from 'axios'
import { API_URL } from './api'
import { enCache } from '@/lib/etiquetas'

// Falla si la API falla: con una lista vacía parecería que no hay series
export const getAllSeries = async () => {
  const res = await fetch(`${API_URL}/api/series`, enCache('series'))
  if (!res.ok) throw new Error(`Error ${res.status} al cargar las series`)
  return res.json()
}

// Las fotos ya están subidas a Cloudinary (uploadToCloudinary.js): aquí van sus URLs (#30)
export const createSerie = (datos) => {
  return axios
    .post(`${API_URL}/api/series`, datos)
    .then((response) => response.data)
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateSerie = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/series/${id}`, cambios)
    .then((response) => response.data)
}

// Si la serie tiene obras hay que decir qué hacer con ellas (#38): { moverA: <id de otra serie> }
// o { obras: 'eliminar' }. Sin eso, el backend responde 409.
export const deleteSerie = (id, conSusObras = {}) => {
  return axios
    .delete(`${API_URL}/api/series/${id}`, { params: conSusObras })
    .then((response) => response.data)
}
