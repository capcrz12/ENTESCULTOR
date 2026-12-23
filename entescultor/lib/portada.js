import { urlCloudinary } from './cloudinary'

/*
 * Fotos de la portada (#131): en cada visita sale una al azar. Son la zona más interesante de una obra
 * (cabeza, busto, manos…), siempre un cuadrado. `recorte` es [x, y, lado], en px de la foto original.
 *
 * Para añadir una: el id de la obra, la dirección de una de sus fotos (o de la portada de su serie) y el
 * recorte. Si la obra se borra o esa foto se quita en el panel, deja de salir sin tocar nada aquí.
 */
const NUBE = 'https://res.cloudinary.com/dpbplocvq/image/upload'

const FOTOS = [
  { id: '6764155b60d6b941d62cb444', foto: 'v1734611952/obras/doliente_zoom.jpg', recorte: [0, 357, 1192] }, // Doliente
  { id: '6835d83f0c52fa72ad476491', foto: 'v1746719815/series/detalle1.jpg', recorte: [153, 130, 2611] }, // Ícaro (portada de Mitos)
  { id: '676414a2403f76e15e0765c8', foto: 'v1734612129/obras/desastrei_zoom.jpg', recorte: [107, 100, 1031] }, // Desastre I
  { id: '676414e160d6b941d62cb435', foto: 'v1734612192/obras/desastreii_zoom.jpg', recorte: [120, 252, 960] }, // Desastre II
  { id: '6764152760d6b941d62cb43d', foto: 'v1734611995/obras/desastreiv_zoom.jpg', recorte: [95, 491, 1031] }, // Desastre IV
  { id: '698ef9c13c8d42a61ab08335', foto: 'v1770977723/obras/DSC_0240.JPG.jpg', recorte: [215, 202, 2265] }, // Leda
  { id: '676449bb3d3e31c5740a4767', foto: 'v1734625721/obras/mujer1_zoom.jpg', recorte: [130, 216, 1202] }, // Mujer y Entorno I
  { id: '6782470161e720f0a134244c', foto: 'v1736591104/obras/caballo_1_zoom.jpg', recorte: [0, 252, 1200] }, // Caballo de guerra I
  { id: '6782472b61e720f0a1342450', foto: 'v1736591146/obras/caballo_2_zoom.jpg', recorte: [0, 144, 1140] }, // Caballo de guerra II
  { id: '678247c461e720f0a1342466', foto: 'v1734630939/obras/st_zoom.jpg', recorte: [0, 0, 1199] }, // Sin título (Sensual)
  { id: '67644ad31059f20ce9bb379b', foto: 'v1734626002/obras/madreii_zoom.jpg', recorte: [72, 180, 1080] }, // Madre
  { id: '6ad6494ac90ba3f1619d1943', foto: 'v1792428361/obras/n3.jpg.jpg', recorte: [458, 0, 2292] }, // Trauma
  { id: '676317410f94faabe1ce0d7c', foto: 'v1734547264/obras/psique1_zoom.jpg', recorte: [118, 144, 970] }, // Psique
  { id: '6776ceb36e4f95873f79fd1b', foto: 'v1735839410/obras/este_zoom.jpg', recorte: [0, 108, 1200] }, // Caras del viento
  { id: '6764498e3d3e31c5740a4763', foto: 'v1734625678/obras/civitas_zoom.jpg', recorte: [249, 252, 1027] }, // Civitas
  { id: '67641480403f76e15e0765c4', foto: 'v1734612095/obras/batallador_zoom.jpg', recorte: [71, 0, 1079] }, // Batallador
  { id: '67644a0f3d3e31c5740a476f', foto: 'v1734625806/obras/silentia_zoom.jpg', recorte: [194, 180, 844] }, // Silentia
].map((opcion) => ({ ...opcion, foto: `${NUBE}/${opcion.foto}` }))

// El dibujo de fondo de la web (sin foto ni obra) es una más del sorteo
const DIBUJO = null

// Todas las opciones, desordenadas: si la primera ya no se puede usar, se prueba la siguiente
export const sortear = () => {
  const opciones = [DIBUJO, ...FOTOS]
  for (let i = opciones.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opciones[i], opciones[j]] = [opciones[j], opciones[i]]
  }
  return opciones
}

export const sigueEnLaObra = (obra, foto) =>
  Boolean(obra?.serieId?.name) && (Boolean(obra.images?.includes(foto)) || obra.serieId.image === foto)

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
