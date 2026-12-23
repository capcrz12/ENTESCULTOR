import { urlCloudinary } from '@/lib/cloudinary'
import { SITIO } from '@/lib/metadatos'
import { rutaObra, rutaSerie } from '@/lib/obra'
import { getAllObras } from '@/services/obras'

// Se genera en cada petición: una obra nueva sale sin volver a desplegar
export const dynamic = 'force-dynamic'

const PAGINAS = ['', '/series', '/autor', '/eventos', '/articulos', '/criticas']

// La fecha más reciente, o undefined si no se conoce ninguna (lo anterior a #50 no la guardaba)
const ultima = (fechas) => fechas.filter(Boolean).sort().at(-1)

// Mapa del sitio para los buscadores (#50): páginas, series y obras, con sus fotos.
// Si la API falla, falla también: un mapa vacío parecería que se han borrado las obras.
export default async function sitemap () {
  // Una obra sin serie no se ve en la web
  const obras = (await getAllObras()).filter(({ serieId }) => serieId)
  const series = Map.groupBy(obras, ({ serieId }) => serieId.name)

  return [
    ...PAGINAS.map((ruta) => ({ url: `${SITIO}${ruta}` })),
    ...[...series].map(([serie, suyas]) => ({
      url: `${SITIO}${rutaSerie(serie)}`,
      lastModified: ultima([suyas[0].serieId.updatedAt, ...suyas.map(({ updatedAt }) => updatedAt)]),
    })),
    ...obras.map((obra) => ({
      url: `${SITIO}${rutaObra(obra.serieId.name, obra)}`,
      lastModified: obra.updatedAt,
      images: obra.images.map((foto) => urlCloudinary(foto, 1080)), // la misma dirección que en la página
    })),
  ]
}
