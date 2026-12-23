import React from 'react'
import { connection } from 'next/server'
import { DibujoPortada, ObraPortada, Portada } from '@/components/portada'
import { metadatos } from '@/lib/metadatos'
import { sigueEnLaObra, sortear, vistaPrevia } from '@/lib/portada'
import { getObraBySlug } from '@/services/obras'

export const metadata = metadatos({
  descripcion: 'Web del escultor Indalecio Pérez Entrena: sus obras en mármol, madera y acero, ordenadas por series, con su biografía, exposiciones, prensa y críticas.',
  ruta: '/',
})

// Los datos de la obra salen de la caché, que se renueva por detrás como mucho cada 5 minutos: así la
// página llega de una vez, con su foto. Si la API tarda demasiado, sale el dibujo.
const CACHE = { next: { revalidate: 300 } }
const ESPERA_MAXIMA = 3000

export default async function HomePage () {
  await connection() // en cada visita, no al compilar
  return <Portada>{await sorteo()}</Portada>
}

// Una obra distinta en cada visita (#131). Si la API falla, queda el dibujo: la portada nunca se cae.
async function sorteo () {
  const signal = AbortSignal.timeout(ESPERA_MAXIMA)

  for (const opcion of sortear()) {
    if (!opcion) break

    const [obra, previa] = await Promise.all([
      getObraBySlug(opcion.id, { ...CACHE, signal }).catch(() => undefined),
      vistaPrevia(opcion),
    ])
    if (obra === undefined) break
    if (sigueEnLaObra(obra, opcion.foto)) return <ObraPortada obra={obra} opcion={opcion} previa={previa} />
  }

  return <DibujoPortada />
}
