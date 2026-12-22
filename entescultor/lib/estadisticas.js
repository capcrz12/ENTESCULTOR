// Analítica propia, anónima y sin cookies (#63): avisa al backend de cada página vista y de
// algunas interacciones. Usa navigator.sendBeacon, que no espera respuesta ni frena la página,
// y manda texto plano para no necesitar preflight. Las visitas de las previews de Vercel no cuentan.
const ACTIVA = process.env.NEXT_PUBLIC_VERCEL_ENV !== 'preview'

const enviar = (tipo, datos) => {
  if (!ACTIVA || typeof window === 'undefined') return
  const url = `/api/stats/${tipo}`
  const cuerpo = JSON.stringify(datos)
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(url, cuerpo)) return
  } catch {
    // si sendBeacon falla, se prueba con fetch
  }
  fetch(url, { method: 'POST', body: cuerpo, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(() => {})
}

const mismoSitio = (url) => {
  try {
    return Boolean(url) && new URL(url).host === window.location.host
  } catch {
    return false
  }
}

// interno: se llega navegando dentro de la web (el origen de la visita ya se contó)
export const registrarVista = (ruta, interno) => {
  const desdeFuera = !interno && !mismoSitio(document.referrer)
  enviar('hit', {
    ruta,
    interno: !desdeFuera,
    referrer: desdeFuera ? document.referrer : '',
    utm: desdeFuera ? new URLSearchParams(window.location.search).get('utm_source') || '' : '',
    ancho: window.innerWidth,
    idioma: navigator.language,
  })
}

// continua: otro tramo de la misma visita a la página (tras volver a la pestaña)
export const registrarTiempo = (ruta, ms, continua) => enviar('evento', { nombre: 'tiempo', ruta, ms, continua })

export const registrarEvento = (nombre, datos = {}) => enviar('evento', { nombre, ruta: window.location.pathname, ...datos })
