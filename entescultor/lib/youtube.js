// Direcciones de YouTube que se pueden pegar en un evento:
// youtube.com/watch?v=ID, youtu.be/ID y youtube.com/embed|shorts|live/ID (también m. y music.)
const ID = /^[\w-]{11}$/
const DOMINIOS = /^(www\.|m\.|music\.)?(youtube\.com|youtube-nocookie\.com)$/

// 't=90', 't=90s' o 't=1m30s' → 90
const leerInicio = (texto) => {
  const partes = String(texto || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/)
  if (!partes) return 0
  const [horas, minutos, segundos] = partes.slice(1).map((n) => Number(n || 0))
  return horas * 3600 + minutos * 60 + segundos
}

// Devuelve { id, inicio } o null si no es un vídeo de YouTube
export const leerVideoYoutube = (texto) => {
  let url
  try {
    url = new URL(String(texto).trim())
  } catch {
    return null
  }
  const [primera, segunda] = url.pathname.split('/').filter(Boolean)
  let id = null
  if (url.hostname === 'youtu.be') id = primera
  else if (DOMINIOS.test(url.hostname)) {
    id = ['embed', 'shorts', 'live'].includes(primera) ? segunda : url.searchParams.get('v')
  }
  if (!ID.test(id || '')) return null
  return { id, inicio: leerInicio(url.searchParams.get('t') || url.searchParams.get('start')) }
}

// Reproductor sin cookies de seguimiento. Solo se debe cargar cuando alguien pulse el play (#119)
export const urlReproductor = ({ id, inicio }) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0${inicio ? `&start=${inicio}` : ''}`

// Miniatura de un vídeo de YouTube, o null si la dirección no es de YouTube. Se enseña siempre con
// next/image: la pide nuestro servidor y YouTube no sabe quién visita la web (#119).
export const miniaturaVideo = (url) => {
  const video = leerVideoYoutube(url)
  return video && `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
}
