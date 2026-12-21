import axios from 'axios'
import { getToken } from './token'
import { subirImagen } from './uploadToCloudinary'

let token = null

/*
export const setToken = newToken => {
  token = `Bearer ${newToken}`
}*/

// La imagen se sube antes a Cloudinary y se envía su URL (#30)
export const createSerie = async ({ name, image }) => {
  const urlImagen = await subirImagen(image, 'series')

  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .post(`${process.env.NEXT_PUBLIC_API_URL}/api/series`, { name, image: urlImagen }, config)
    .then((response) => response.data)
    .catch((error) => {
      console.error('Error creating serie:', error)
      throw error
    })
}

export const putTitleSerie = ({ name, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/series/title/${id}`,
      { name },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putImageSerie = ({ image, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/series/image/${id}`,
      { image },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}
export const getAllSeries = async () => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/series`,
      { cache: 'no-store' }
    )
    if (!response.ok) {
      throw new Error('No se ha podido completar la petición')
    }
    return await response.json()
  } catch (error) {
    console.error('Fetch error:', error)
    return []
  }
}
// export const getAllSeries = () => {
//   return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/series`)
//     .then(res => res.json())
// }

export const deleteSerie = ({ id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
      'Content-Type': 'multipart/form-data',
    },
  }

  return axios
    .delete(`${process.env.NEXT_PUBLIC_API_URL}/api/series/${id}`, config)
    .then((response) => {
      const { data } = response
      return data
    })
}
