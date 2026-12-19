import axios from 'axios'
import { setToken } from './token'

const CLAVE = 'UsuarioLogueado'
let alCaducar = null
let interceptorInstalado = false

// Lee la fecha de caducidad (exp, en segundos) del JWT sin verificar la firma:
// solo sirve para saber si ya ha caducado y no molestar al backend.
export const tokenCaducado = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export const guardarSesion = (usuario) => {
  window.localStorage.setItem(CLAVE, JSON.stringify(usuario))
  setToken(usuario.token)
}

export const borrarSesion = () => {
  window.localStorage.removeItem(CLAVE)
  setToken(null)
}

// Devuelve el usuario guardado si su token sigue vigente; si ha caducado, borra la sesión
export const recuperarSesion = () => {
  const json = window.localStorage.getItem(CLAVE)
  if (!json) return { usuario: null, caducada: false }

  try {
    const usuario = JSON.parse(json)
    if (!usuario || !usuario.token) {
      borrarSesion()
      return { usuario: null, caducada: false }
    }
    if (tokenCaducado(usuario.token)) {
      // Se deja en localStorage (sin token en memoria) para poder avisar de que ha caducado;
      // se sobrescribe al volver a iniciar sesión y se borra al cerrar sesión
      setToken(null)
      return { usuario: null, caducada: true }
    }
    setToken(usuario.token)
    return { usuario, caducada: false }
  } catch {
    borrarSesion()
    return { usuario: null, caducada: false }
  }
}

// Ante cualquier 401 de una petición autenticada, cierra la sesión y avisa al panel
export const vigilarSesion = (callback) => {
  alCaducar = callback
  if (interceptorInstalado) return
  interceptorInstalado = true

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response && error.response.status
      const autenticada = error.config && error.config.headers && error.config.headers.Authorization
      if (status === 401 && autenticada) {
        borrarSesion()
        if (alCaducar) alCaducar()
      }
      return Promise.reject(error)
    }
  )
}
