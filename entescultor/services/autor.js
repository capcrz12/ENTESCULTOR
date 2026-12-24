import axios from 'axios'
import { API_URL } from './api'
import { enCache } from '@/lib/etiquetas'

export const getAutor = async () => {
  const res = await fetch(`${API_URL}/api/autor`, enCache('autor'))
  if (!res.ok) throw new Error(`Error ${res.status} al cargar el autor`)
  return res.json()
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateAutor = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/autor/${id}`, cambios)
    .then((response) => response.data)
}
