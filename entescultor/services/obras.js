import axios from 'axios'
import { API_URL } from './api'
import { subirImagen, subirImagenes } from './uploadToCloudinary'


export const getAllObras = () => {
  return fetch(`${API_URL}/api/obras`, {
    cache: 'no-store',
  }).then((res) => res.json())
}

// Devuelve null si la serie no existe (el backend responde 404 con { error })
export const getObrasBySerie = async (name) => {
  const api = API_URL
  let res = await fetch(`${api}/api/obras/serie/${name}`, { cache: 'no-store' })

  // Transición (#25): un backend anterior a /serie/:name responde 404 sin cuerpo.
  // En ese caso se usa la ruta antigua, para que el frontend funcione con los dos
  // backends (Preview contra producción y el rato entre los dos despliegues).
  // Quitar cuando el backend nuevo esté en producción.
  if (res.status === 404 && !(await res.clone().text())) {
    res = await fetch(`${api}/api/obras/${name}`, { cache: 'no-store' })
  }

  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Error ${res.status} al cargar las obras de la serie`)
  return res.json()
}

export const createObra = async ({
  title,
  images,
  material,
  largo,
  ancho,
  alto,
  serieId,
}) => {
  const urls = await subirImagenes(images, 'obras')

  const body = {
    title,
    material,
    largo,
    ancho,
    alto,
    serieId,
    images: urls,
  }

  return axios
    .post(`${API_URL}/api/obras`, body)
    .then((response) => response.data)
}

export const putTitleObra = ({ title, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/title/${id}`,
      { title })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putAltoObra = ({ alto, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/alto/${id}`,
      { alto })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putAnchoObra = ({ ancho, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/ancho/${id}`,
      { ancho })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putLargoObra = ({ largo, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/largo/${id}`,
      { largo })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putMaterialObra = ({ material, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/material/${id}`,
      { material })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putSerieObra = ({ serieId, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/serieId/${id}`,
      { serieId })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteImageObra = ({ image, id }) => {
  return axios
    .put(
      `${API_URL}/api/obras/deleteImage/${id}`,
      { image })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const uploadImageObra = async ({ image, id }) => {
  const urlImagen = await subirImagen(image, 'obras')

  return axios
    .put(
      `${API_URL}/api/obras/uploadImage/${id}`,
      { image: urlImagen })
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteObra = ({ id }) => {
  return axios
    .delete(`${API_URL}/api/obras/${id}`)
    .then((response) => {
      const { data } = response
      return data
    })
}
