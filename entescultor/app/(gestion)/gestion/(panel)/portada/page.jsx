import React, { Suspense } from 'react'
import { CargaPortada } from '@/components/panel/carga'
import ObrasPortada from '@/components/panel/obrasPortada'
import { cargarEntidad, ordenarObras } from '@/lib/datosPanel'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Portada · ENTESCULTOR' }

async function Contenido () {
  const [obras, series] = await Promise.all([cargarEntidad('obras'), cargarEntidad('series')])

  // Solo las que se ven en la web: con serie y con fotos. La portada de la serie también se puede elegir.
  const elegibles = ordenarObras(obras, series)
    .filter(({ serieId, images }) => serieId?.name && images.length)
    .map(({ id, title, material, images, serieId, portada }) => {
      const fotos = [...new Set([...images, serieId.image].filter(Boolean))]
      return {
        id,
        titulo: title,
        material: material || '',
        serie: serieId.name,
        fotos,
        deSerie: images.includes(serieId.image) ? null : serieId.image,
        portada: fotos.includes(portada?.foto) ? portada : null,
      }
    })

  return <ObrasPortada iniciales={elegibles} />
}

// Las obras que salen en la portada de la web (#134)
export default async function PortadaPage () {
  await exigirSesion()

  return (
    <Suspense fallback={<CargaPortada />}>
      <Contenido />
    </Suspense>
  )
}
