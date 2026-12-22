import axios from 'axios'
import { API_URL } from './api'

// Lectura de la analítica para el dashboard (#64). Se guarda unos minutos en memoria, para que
// cambiar de periodo o volver al inicio no repita la petición.
const VIGENCIA_MS = 3 * 60 * 1000
const cache = new Map()

const leer = (ruta, periodo) => {
  const clave = `${ruta}|${periodo.desde}|${periodo.hasta}`
  const guardada = cache.get(clave)
  if (guardada && Date.now() - guardada.momento < VIGENCIA_MS) return guardada.promesa

  const promesa = axios.get(`${API_URL}/api/stats/${ruta}`, { params: periodo }).then((response) => response.data)
  cache.set(clave, { momento: Date.now(), promesa })
  // Un fallo no se guarda: el siguiente intento vuelve a pedirlo
  promesa.catch(() => cache.delete(clave))
  return promesa
}

export const getResumen = (periodo) => leer('resumen', periodo)
export const getRankingSeries = (periodo) => leer('series', periodo)
export const getRankingObras = (periodo) => leer('obras', periodo)
export const getEstadisticasObra = (id, periodo) => leer(`obras/${encodeURIComponent(id)}`, periodo)
