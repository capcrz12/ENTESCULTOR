import axios from 'axios'

// La sesión vive en una cookie httpOnly que pone el backend al iniciar sesión (#32):
// el navegador la manda sola en cada petición a /api y este código no puede leerla.
// Aquí solo se vigila que no caduque mientras el panel está abierto.

let alCaducar = null
let interceptorInstalado = false

// Ante un 401 de la API (salvo del propio login, que da 401 con credenciales incorrectas),
// la sesión ha caducado o no es válida: se avisa al panel para que vuelva al login
export const vigilarSesion = (callback) => {
  alCaducar = callback
  if (interceptorInstalado) return
  interceptorInstalado = true

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response && error.response.status
      const url = (error.config && error.config.url) || ''
      if (status === 401 && url.includes('/api/') && !url.includes('/api/login') && alCaducar) {
        alCaducar()
      }
      return Promise.reject(error)
    }
  )
}
