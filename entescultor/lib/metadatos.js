import { imagenParaCompartir } from './cloudinary'

// Título, descripción y vista previa al compartir de cada página pública (#49)

export const SITIO = 'https://www.entescultor.com'
export const NOMBRE = 'Indalecio Pérez Entrena'
export const OFICIO = 'escultor y pintor' // cómo se le presenta (#73)

// Corta el texto por una palabra para que quepa en una descripción
export const resumir = (texto = '', maximo = 160) => {
  const seguido = texto.replace(/\s+/g, ' ').trim()
  return seguido.length > maximo ? `${seguido.slice(0, maximo - 3).replace(/[\s,;:.]+\S*$/, '')}…` : seguido
}

/*
 * - titulo: sin el nombre del autor, que lo añade la plantilla del layout. La portada no lleva.
 * - ruta: la dirección buena de la página (canonical).
 * - imagen: una foto de Cloudinary. Sin ella, se usa la imagen general de la web.
 */
export const metadatos = ({ titulo, descripcion, ruta, imagen }) => ({
  // con undefined, la página se quedaría sin el título del layout
  ...(titulo && { title: titulo }),
  description: descripcion,
  alternates: { canonical: ruta },
  openGraph: {
    type: 'website',
    siteName: NOMBRE,
    locale: 'es_ES',
    title: titulo || `${NOMBRE}, ${OFICIO}`,
    description: descripcion,
    url: ruta,
    images: [{
      url: imagen ? imagenParaCompartir(imagen) : '/compartir.jpg',
      width: 1200,
      height: 630,
      alt: imagen && titulo ? titulo : NOMBRE,
    }],
  },
  // El título, la descripción y la imagen los toma de Open Graph
  twitter: { card: 'summary_large_image' },
})
