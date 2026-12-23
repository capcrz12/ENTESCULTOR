import { urlCloudinary } from './cloudinary'

/*
 * Portada (#131, #134): en cada visita sale una obra al azar. Se eligen en la sección «Portada» del panel
 * y cada una guarda en `portada` su foto y el cuadrado que se enseña: `recorte`, [x, y, lado], en px de la
 * foto original. `movil` es el recorte del móvil, solo si se ha puesto distinto.
 */

// Marca de los datos en la caché, para renovarlos al guardar en el panel (lib/refrescarPortada.js)
export const ETIQUETA_PORTADA = 'portada'

// El dibujo de fondo de la web (sin foto ni obra) es una opción más: para él devuelve undefined
export const sortear = (obras) => obras[Math.floor(Math.random() * (obras.length + 1))]

// La foto en 24 px, dentro de la propia página: se ve desenfocada hasta que llega la de verdad
export const vistaPrevia = async ({ foto, recorte }) => {
  const url = urlCloudinary(foto, 24, recorte).replace('f_auto,q_auto', 'f_webp,q_60')
  const res = await fetch(url, { cache: 'force-cache', signal: AbortSignal.timeout(1500) }).catch(() => null)
  if (!res?.ok) return null
  return `data:image/webp;base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`
}

// Atributos del <img>: el recorte en varios tamaños, sin pasar de los px que tiene
export const imagenPortada = ({ foto, recorte }, sizes) => {
  const lado = Math.min(recorte[2], 2560)
  const anchos = [...[640, 828, 1080, 1440, 1920].filter((ancho) => ancho < lado), lado]
  return {
    src: urlCloudinary(foto, Math.min(lado, 1080), recorte),
    srcSet: anchos.map((ancho) => `${urlCloudinary(foto, ancho, recorte)} ${ancho}w`).join(', '),
    sizes,
  }
}
