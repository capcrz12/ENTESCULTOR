import axios from 'axios'
import { getToken } from './token'
import { subirImagen, subirImagenes } from './uploadToCloudinary'

let token = null

export const getAllEventos = () => {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos`, { cache: 'no-store' })
    .then(res => res.json())
}

// Las imágenes se suben antes a Cloudinary y se envían sus URLs (#30)
export const createEvento = async ({ title, fecha, nota, url, images, enlace }) => {

  const urls = await subirImagenes(images, 'eventos')

  token = getToken()
  
  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .post(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos`, { title, fecha, nota, url, images: urls, enlace }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putTitleEvento = ({ title, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/title/${id}`, { title }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putFechaEvento = ({ fecha, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/fecha/${id}`, { fecha }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putNotaEvento = ({ nota, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/nota/${id}`, { nota }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putUrlEvento = ({ url, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/url/${id}`, { url }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putEnlaceEvento = ({ enlace, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/enlace/${id}`, { enlace }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteImageEvento = ({ image, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/deleteImage/${id}`, { image }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const uploadImageEvento = async ({ image, id }) => {

  const urlImagen = await subirImagen(image, 'eventos')

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/uploadImage/${id}`, { image: urlImagen }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteEvento = ({ id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token,
      'Content-Type': 'multipart/form-data'
    }
  }

  return axios
    .delete(`${process.env.NEXT_PUBLIC_API_URL}/api/eventos/${id}`, config)
    .then((response) => {
      const { data } = response
      return data
    })
}