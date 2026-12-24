import axios from 'axios'
import { API_URL } from './api'

// Envía un mensaje al escultor (#52): { nombre, email, asunto, mensaje, web }. No se guarda en la web.
export const enviarMensaje = (datos) => {
  return axios.post(`${API_URL}/api/contacto`, datos)
}
