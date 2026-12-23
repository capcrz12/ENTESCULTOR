import axios from 'axios'
import { API_URL } from './api'

export const getAllObras = () => {
  return fetch(`${API_URL}/api/obras`, {
    cache: 'no-store',
  }).then((res) => res.json())
}

// Devuelve null si la serie no existe (el backend responde 404 con { error })
export const getObrasBySerie = async (name) => {
  const api = API_URL
  let res = await fetch(`${api}/api/obras/serie/${name}`, { cache: 'no-store' })

  // Transición (#25): un backend anterior a /serie/:name responde 404 sin cuerpo.
  // En ese caso se usa la ruta antigua, para que el frontend funcione con los dos
  // backends (Preview contra producción y el rato entre los dos despliegues).
  // Quitar cuando el backend nuevo esté en producción.
  if (res.status === 404 && !(await res.clone().text())) {
    res = await fetch(`${api}/api/obras/${name}`, { cache: 'no-store' })
  }

  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Error ${res.status} al cargar las obras de la serie`)
  return res.json()
}

// Las obras que salen en la portada (#134): [{ id, title, slug, material, serie, portada: { foto, recorte, movil? } }]
export const getObrasPortada = async (opciones) => {
  const res = await fetch(`${API_URL}/api/obras/portada`, opciones)
  if (!res.ok) throw new Error(`Error ${res.status} al cargar las obras de la portada`)
  return res.json()
}

// Una obra por su dirección (o por su id), con su serie. Devuelve null si no existe (#42)
export const getObraBySlug = async (slug) => {
  const res = await fetch(`${API_URL}/api/obras/slug/${slug}`, { cache: 'no-store' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Error ${res.status} al cargar la obra`)
  return res.json()
}

// Las fotos ya están subidas a Cloudinary (uploadToCloudinary.js): aquí van sus URLs (#30)
export const createObra = (datos) => {
  return axios
    .post(`${API_URL}/api/obras`, datos)
    .then((response) => response.data)
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateObra = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/obras/${id}`, cambios)
    .then((response) => response.data)
}

export const deleteObra = (id) => {
  return axios
    .delete(`${API_URL}/api/obras/${id}`)
    .then((response) => response.data)
}
