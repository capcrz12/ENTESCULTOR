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

export const putTitleEvento = ({ title, id }) => {

  return axios
    .put(`${API_URL}/api/eventos/title/${id}`, { title })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putFechaEvento = ({ fecha, id }) => {

  return axios
    .put(`${API_URL}/api/eventos/fecha/${id}`, { fecha })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putNotaEvento = ({ nota, id }) => {

  return axios
    .put(`${API_URL}/api/eventos/nota/${id}`, { nota })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putUrlEvento = ({ url, id }) => {

  return axios
    .put(`${API_URL}/api/eventos/url/${id}`, { url })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putEnlaceEvento = ({ enlace, id }) => {

  return axios
    .put(`${API_URL}/api/eventos/enlace/${id}`, { enlace })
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