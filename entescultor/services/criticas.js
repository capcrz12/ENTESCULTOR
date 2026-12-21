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

export const putAutorCritica = ({ autor, id }) => {

  return axios
    .put(`${API_URL}/api/criticas/autor/${id}`, { autor })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putFechaCritica = ({ fecha, id }) => {

  return axios
    .put(`${API_URL}/api/criticas/fecha/${id}`, { fecha })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putTextoCritica = ({ texto, id }) => {

  return axios
    .put(`${API_URL}/api/criticas/texto/${id}`, { texto })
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
