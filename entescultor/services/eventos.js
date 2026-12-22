import axios from 'axios'
import { API_URL } from './api'
import { subirImagen, subirImagenes } from './uploadToCloudinary'


export const getAllEventos = () => {
  return fetch(`${API_URL}/api/eventos`, { cache: 'no-store' })
    .then(res => res.json())
}

// Las imágenes se suben antes a Cloudinary y se envían sus URLs (#30)
export const createEvento = async ({ title, fecha, nota, url, images, enlace }) => {

  const urls = await subirImagenes(images, 'eventos')

  return axios
    .post(`${API_URL}/api/eventos`, { title, fecha, nota, url, images: urls, enlace })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteImageEvento = ({ image, id }) => {

  return axios
    .put(`${API_URL}/api/eventos/deleteImage/${id}`, { image })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const uploadImageEvento = async ({ image, id }) => {

  const urlImagen = await subirImagen(image, 'eventos')

  return axios
    .put(`${API_URL}/api/eventos/uploadImage/${id}`, { image: urlImagen })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteEvento = ({ id }) => {

  return axios
    .delete(`${API_URL}/api/eventos/${id}`)
    .then((response) => {
      const { data } = response
      return data
    })
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateEvento = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/eventos/${id}`, cambios)
    .then((response) => response.data)
}

// Compatibilidad con los formularios actuales del panel (se quitarán con el nuevo panel)
export const putTitleEvento = ({ title, id }) => updateEvento(id, { title })
export const putFechaEvento = ({ fecha, id }) => updateEvento(id, { fecha })
export const putNotaEvento = ({ nota, id }) => updateEvento(id, { nota })
export const putUrlEvento = ({ url, id }) => updateEvento(id, { url })
export const putEnlaceEvento = ({ enlace, id }) => updateEvento(id, { enlace })
