import axios from 'axios'
import { getToken } from './token'
import { uploadToCloudinary } from './uploadToCloudinary'

let token = null

export const getAllObras = () => {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/obras`, {
    cache: 'no-store',
  }).then((res) => res.json())
}

// Devuelve null si la serie no existe (404)
export const getObrasBySerie = (name) => {
  let nombre = name
  try { nombre = decodeURIComponent(name) } catch { /* ya venía decodificado */ }

  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/obras/serie/${encodeURIComponent(nombre)}`, {
    cache: 'no-store',
  }).then((res) => {
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Error ${res.status} al cargar las obras de la serie`)
    return res.json()
  })
}

export const getObra = (id) => {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/obras/${id}`, {
    cache: 'no-store',
  }).then((res) => {
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Error ${res.status} al cargar la obra`)
    return res.json()
  })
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
  token = getToken()

  const urls = []

  for (let i = 0; i < images.length; i++) {
    const url = await uploadToCloudinary(images[i], 'obras')
    urls.push(url)
  }

  const body = {
    title,
    material,
    largo,
    ancho,
    alto,
    serieId,
    images: urls,
  }

  const config = {
    headers: {
      Authorization: token,
      // "Content-Type": "multipart/form-data",
      'Content-Type': 'application/json',
    },
  }

  return axios
    .post(`${process.env.NEXT_PUBLIC_API_URL}/api/obras`, body, config)
    .then((response) => response.data)
}

export const putTitleObra = ({ title, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/title/${id}`,
      { title },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putAltoObra = ({ alto, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/alto/${id}`,
      { alto },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putAnchoObra = ({ ancho, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/ancho/${id}`,
      { ancho },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putLargoObra = ({ largo, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/largo/${id}`,
      { largo },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putMaterialObra = ({ material, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/material/${id}`,
      { material },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const putSerieObra = ({ serieId, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/serieId/${id}`,
      { serieId },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteImageObra = ({ image, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/deleteImage/${id}`,
      { image },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const uploadImageObra = ({ image, id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
      'Content-Type': 'multipart/form-data',
    },
  }

  return axios
    .put(
      `${process.env.NEXT_PUBLIC_API_URL}/api/obras/uploadImage/${id}`,
      { image },
      config
    )
    .then((response) => {
      const { data } = response
      return data
    })
}

export const deleteObra = ({ id }) => {
  token = getToken()

  const config = {
    headers: {
      Authorization: token,
    },
  }

  return axios
    .delete(`${process.env.NEXT_PUBLIC_API_URL}/api/obras/${id}`, config)
    .then((response) => {
      const { data } = response
      return data
    })
}
