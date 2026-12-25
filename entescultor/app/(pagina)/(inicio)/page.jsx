import React from 'react'
import { connection } from 'next/server'
import { DibujoPortada, ObraPortada, Portada } from '@/components/portada'
import { ETIQUETAS } from '@/lib/etiquetas'
import { metadatos } from '@/lib/metadatos'
import { sortear, vistaPrevia } from '@/lib/portada'
import { getObrasPortada } from '@/services/obras'

export const metadata = metadatos({
  descripcion: 'Web del escultor y pintor Indalecio Pérez Entrena: sus esculturas en mármol, madera y acero, ordenadas por series, con su biografía, exposiciones, prensa y críticas.',
  ruta: '/',
})

// Las obras salen de la caché: así la página llega de una vez, con su foto. Se renueva al guardar en el
// panel y, por detrás, como mucho cada 5 minutos. Si la API tarda demasiado, sale el dibujo.
const CACHE = { next: { revalidate: 300, tags: [ETIQUETAS.obras] } }
const ESPERA_MAXIMA = 3000

// Una obra distinta en cada visita (#131). Si la API falla, queda el dibujo: la portada nunca se cae.
export default async function HomePage () {
  await connection() // en cada visita, no al compilar
  const obras = await getObrasPortada({ ...CACHE, signal: AbortSignal.timeout(ESPERA_MAXIMA) }).catch(() => [])
  const obra = sortear(obras)
  // La del móvil solo hace falta si se ve otro trozo de la foto
  const previas = obra && await Promise.all([obra.portada.recorte, obra.portada.movil]
    .map((recorte) => recorte && vistaPrevia({ foto: obra.portada.foto, recorte })))

  return (
    <Portada>
      {obra ? <ObraPortada obra={obra} previas={previas} /> : <DibujoPortada />}
    </Portada>
  )
}
