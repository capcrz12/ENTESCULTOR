import axios from 'axios'
import { API_URL } from './api'
import { subirImagen, subirImagenes } from './uploadToCloudinary'


export const getAllCriticas = () => {
  return fetch(`${API_URL}/api/criticas`, { cache: 'no-store' })
    .then(res => res.json())
}

// Las imágenes se suben antes a Cloudinary y se envían sus URLs (#30)
export const createCritica = async ({ autor, fecha, texto, images }) => {

  const urls = await subirImagenes(images, 'criticas')

  return axios
    .post(`${API_URL}/api/criticas`, { autor, fecha, texto, images: urls })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteImageCritica = ({ image, id }) => {

  return axios
    .put(`${API_URL}/api/criticas/deleteImage/${id}`, { image })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const uploadImageCritica = async ({ image, id }) => {

  const urlImagen = await subirImagen(image, 'criticas')

  return axios
    .put(`${API_URL}/api/criticas/uploadImage/${id}`, { image: urlImagen })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteCritica = ({ id }) => {

  return axios
    .delete(`${API_URL}/api/criticas/${id}`)
    .then((response) => {
      const { data } = response
      return data
    })
}

// Edición unificada (#33): cambia solo los campos que vengan en `cambios`
export const updateCritica = (id, cambios) => {
  return axios
    .put(`${API_URL}/api/criticas/${id}`, cambios)
    .then((response) => response.data)
}

// Compatibilidad con los formularios actuales del panel (se quitarán con el nuevo panel)
export const putAutorCritica = ({ autor, id }) => updateCritica(id, { autor })
export const putFechaCritica = ({ fecha, id }) => updateCritica(id, { fecha })
export const putTextoCritica = ({ texto, id }) => updateCritica(id, { texto })
