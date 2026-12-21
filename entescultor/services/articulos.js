import axios from 'axios'
import { getToken } from './token'
import { subirImagen } from './uploadToCloudinary'

let token = null

export const getAllArticulos = () => {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos`, { cache: 'no-store' })
    .then(res => res.json())
}

// La imagen es opcional: si la hay, se sube antes a Cloudinary y se envía su URL (#30)
export const createArticulo = async ({ titulo, fecha, texto, image, url }) => {

  const urlImagen = await subirImagen(image, 'articulos')

  token = getToken()
  
  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .post(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos`, { titulo, fecha, texto, image: urlImagen, url }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putTitleArticulo = ({ title, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos/title/${id}`, { title }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putFechaArticulo = ({ fecha, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos/fecha/${id}`, { fecha }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putTextoArticulo = ({ texto, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos/texto/${id}`, { texto }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putUrlArticulo = ({ url, id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos/url/${id}`, { url }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putImageArticulo = async ({ image, id }) => {

  const urlImagen = await subirImagen(image, 'articulos')

  token = getToken()

  const config = {
    headers: {
      Authorization: token
    }
  }

  return axios
    .put(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos/image/${id}`, { image: urlImagen }, config)
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteArticulo = ({ id }) => {

  token = getToken()

  const config = {
    headers: {
      Authorization: token,
      'Content-Type': 'multipart/form-data'
    }
  }

  return axios
    .delete(`${process.env.NEXT_PUBLIC_API_URL}/api/articulos/${id}`, config)
    .then((response) => {
      const { data } = response
      return data
    })
}
