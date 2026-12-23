// Medidas y proporción (ancho / alto) de una foto de Cloudinary, para reservar su sitio antes de
// que se descargue y que la página no dé saltos al llegar (#89).
//
// Cloudinary la da sin credenciales: la misma URL con «fl_getinfo» devuelve un JSON con
// el ancho y el alto. Una URL de Cloudinary no cambia de contenido (lleva la versión), así
// que la respuesta se guarda en la caché de datos de Next y solo se pide una vez por foto.
// Si falla o tarda, devuelve null y la foto se carga como siempre.
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/

// { ancho, alto } en píxeles
export const getMedidas = async (url) => {
  const partes = CLOUDINARY.exec(url ?? '')
  if (!partes) return null
  try {
    const res = await fetch(`${partes[1]}fl_getinfo/${partes[2]}`, {
      cache: 'force-cache',
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return null
    const { output } = await res.json()
    if (!(output?.width > 0 && output?.height > 0)) return null
    return { ancho: output.width, alto: output.height }
  } catch {
    return null
  }
}

export const getProporcion = async (url) => {
  const medidas = await getMedidas(url)
  return medidas && Math.round((medidas.ancho / medidas.alto) * 10000) / 10000
}

// Las proporciones de varias fotos, en paralelo y en el mismo orden
export const getProporciones = (urls = []) => Promise.all(urls.map(getProporcion))
