import axios from 'axios'
import { API_URL } from './api'
import { subirImagen } from './uploadToCloudinary'


export const getAutor = () => {
  return fetch(`${API_URL}/api/autor`, { cache: 'no-store' })
    .then(res => res.json())
}

export const createTextoAutor = ({ texto }) => {

  return axios
    .post(`${API_URL}/api/autor`, { texto })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putImageAutor = async ({ image }) => {

  const urlImagen = await subirImagen(image, 'autor')

  return axios
    .put(`${API_URL}/api/autor/image`, { image: urlImagen })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putAutor = ({ texto, id }) => {

  return axios
    .put(`${API_URL}/api/autor/${id}`, { texto })
    .then((response) => {
      const { data } = response
      return data
    })
}