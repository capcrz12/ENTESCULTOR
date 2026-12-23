import React, { Suspense } from 'react'
import { connection } from 'next/server'
import { DibujoPortada, ObraPortada, Portada } from '@/components/portada'
import { metadatos } from '@/lib/metadatos'
import { sigueEnLaObra, sortear } from '@/lib/portada'
import { getObraBySlug } from '@/services/obras'

export const metadata = metadatos({
  descripcion: 'Web del escultor Indalecio Pérez Entrena: sus obras en mármol, madera y acero, ordenadas por series, con su biografía, exposiciones, prensa y críticas.',
  ruta: '/',
})

export default function HomePage () {
  return (
    <Portada>
      <Suspense>
        <Sorteo />
      </Suspense>
    </Portada>
  )
}

// Una obra distinta en cada visita (#131). Si la API falla, queda el dibujo: la portada nunca se cae.
async function Sorteo () {
  await connection() // en cada petición, no al compilar

  for (const opcion of sortear()) {
    if (!opcion) break

    const obra = await getObraBySlug(opcion.id).catch(() => undefined)
    if (obra === undefined) break
    if (sigueEnLaObra(obra, opcion.foto)) return <ObraPortada obra={obra} opcion={opcion} />
  }

  return <DibujoPortada />
}
