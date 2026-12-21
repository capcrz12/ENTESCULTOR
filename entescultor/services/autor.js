import axios from 'axios'
import { getToken } from './token'
import { subirImagen } from './uploadToCloudinary'

let token = null

export const getAutor = () => {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/autor`, { cache: 'no-store' })
    .then(res => res.json())
}

export const createTextoAutor = ({ texto }) => {

  token = getToken()
  
  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .post(`${process.env.NEXT_PUBLIC_API_URL}/api/autor`, { texto }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putImageAutor = async ({ image }) => {

  const urlImagen = await subirImagen(image, 'autor')

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/autor/image`, { image: urlImagen }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putAutor = ({ texto, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/autor/${id}`, { texto }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}