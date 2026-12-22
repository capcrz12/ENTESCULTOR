import axios from 'axios'
import { API_URL } from './api'
import { subirImagen } from './uploadToCloudinary'


export const getAllArticulos = () => {
  return fetch(`${API_URL}/api/articulos`, { cache: 'no-store' })
    .then(res => res.json())
}

// La imagen es opcional: si la hay, se sube antes a Cloudinary y se envía su URL (#30)
export const createArticulo = async ({ titulo, fecha, texto, image, url }) => {

  const urlImagen = await subirImagen(image, 'articulos')

  return axios
    .post(`${API_URL}/api/articulos`, { titulo, fecha, texto, image: urlImagen, url })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putImageArticulo = async ({ image, id }) => {

  const urlImagen = await subirImagen(image, 'articulos')

  return axios
    .put(`${API_URL}/api/articulos/image/${id}`, { image: urlImagen })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteArticulo = ({ id }) => {

  return axios
    .delete(`${API_URL}/api/articulos/${id}`)
    .then((response) => {
      const { data } = response
      return data
    })
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateArticulo = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/articulos/${id}`, cambios)
    .then((response) => response.data)
}

// Compatibilidad con los formularios actuales del panel (se quitarán con el nuevo panel)
export const putTitleArticulo = ({ title, id }) => updateArticulo(id, { title })
export const putFechaArticulo = ({ fecha, id }) => updateArticulo(id, { fecha })
export const putTextoArticulo = ({ texto, id }) => updateArticulo(id, { texto })
export const putUrlArticulo = ({ url, id }) => updateArticulo(id, { url })
