import { urlCloudinary } from '@/lib/cloudinary'
import { SECCIONES, cargarEntradas } from '@/lib/entradas'
import { SITIO } from '@/lib/metadatos'
import { rutaObra, rutaSerie } from '@/lib/obra'
import { getAllObras } from '@/services/obras'

const PAGINAS = ['', '/series', '/autor', '/eventos', '/articulos', '/criticas', '/contacto', '/privacidad']

// La fecha más reciente, o undefined si no se conoce ninguna (lo anterior a #50 no la guardaba)
const ultima = (fechas) => fechas.filter(Boolean).sort().at(-1)

// La misma dirección que en la página
const imagenes = (fotos) => fotos.map((foto) => urlCloudinary(foto, 1080))

// Mapa del sitio para los buscadores (#50): páginas, series, obras, eventos, artículos y críticas, con sus fotos.
// Si la API falla, falla también: un mapa vacío parecería que se han borrado las obras.
// Sale de la caché y se rehace al guardar en el panel (#51): una obra nueva aparece sin volver a desplegar.
export default async function sitemap () {
  const [todas, ...entradas] = await Promise.all([getAllObras(), ...Object.keys(SECCIONES).map(cargarEntradas)])
  // Una obra sin serie no se ve en la web
  const obras = todas.filter(({ serieId }) => serieId)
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
      images: imagenes(obra.images),
    })),
    ...entradas.flat().map(({ ruta, actualizada, fotos }) => ({
      url: `${SITIO}${ruta}`,
      lastModified: actualizada,
      images: imagenes(fotos),
    })),
  ]
}
