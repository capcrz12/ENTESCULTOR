import { urlCloudinary } from './cloudinary'
import { mayuscula } from './entidades'
import { NOMBRE, SITIO } from './metadatos'
import { rutaObra, rutaSerie } from './obra'

// Lo que se cuenta a los buscadores en JSON-LD (schema.org, #50). Los campos sin dato
// quedan en undefined y JSON.stringify no los escribe.

// Los datos fijos salen de la biografía de la web
const AUTOR = {
  '@type': 'Person',
  '@id': `${SITIO}/autor#persona`,
  name: NOMBRE,
  url: `${SITIO}/autor`,
}

export const datosAutor = ({ texto, image }) => ({
  '@context': 'https://schema.org',
  ...AUTOR,
  jobTitle: ['Escultor', 'Pintor'],
  description: texto,
  image: image && urlCloudinary(image, 1080),
  birthDate: '1961',
  birthPlace: { '@type': 'Place', name: 'Granada, España' },
  sameAs: ['https://www.facebook.com/entescultor/'],
})

const centimetros = (value) => value ? { '@type': 'QuantitativeValue', value, unitCode: 'CMT', unitText: 'cm' } : undefined

export const datosObra = (serie, obra) => {
  const url = SITIO + rutaObra(serie, obra)
  const { anioInicio, anioFin } = obra
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VisualArtwork',
        '@id': `${url}#obra`,
        url,
        name: mayuscula(obra.title),
        description: obra.descripcion || undefined,
        image: obra.images.map((foto) => urlCloudinary(foto, 1080)),
        artform: 'Escultura',
        artMedium: obra.material || undefined,
        height: centimetros(obra.alto),
        width: centimetros(obra.ancho),
        depth: centimetros(obra.largo),
        // un intervalo si llevó más de un año (ISO 8601)
        dateCreated: anioInicio ? [anioInicio, anioFin].filter(Boolean).join('/') : undefined,
        creator: AUTOR,
        isPartOf: { '@type': 'CreativeWorkSeries', name: mayuscula(serie), url: SITIO + rutaSerie(serie) },
      },
      // La ruta que Google enseña en vez de la dirección
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          ['Series', `${SITIO}/series`],
          [mayuscula(serie), SITIO + rutaSerie(serie)],
          [mayuscula(obra.title), url],
        ].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
      },
    ],
  }
}
