import axios from 'axios'
import { API_URL } from './api'

const baseUrl = `${API_URL}/api/login`

export const login = async credentials => {
  const { data } = await axios.post(baseUrl, credentials)
  return data
}

export const emailRecovery = async email => {
  const { data } = await axios.post(`${baseUrl}/email`, email)
  return data
}

export const resetPassword = async (token, newPassword) => {
  const response = await axios.post(`${API_URL}/api/login/reset-password`, { token, newPassword })
  return response.data
}

export const checkToken = async token => {
  const response = await axios.post(`${API_URL}/api/login/check-token`, { token })
  return response.data
}

// Usuario de la sesión actual, o error 401 si no hay sesión válida
export const getSesion = async () => {
  const { data } = await axios.get(`${API_URL}/api/login/sesion`)
  return data
}

// Cierra la sesión: el backend borra la cookie
export const logout = async () => {
  await axios.post(`${API_URL}/api/login/logout`)
}
