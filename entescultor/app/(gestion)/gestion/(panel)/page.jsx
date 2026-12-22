import React, { Suspense } from 'react'
import Dashboard from '@/components/dashboard'
import { CargaContenido } from '@/components/estadisticas/skeletons'
import ResumenContenido from '@/components/resumenContenido'
import { exigirSesion } from '@/lib/sesionServidor'
import { resumirContenido } from '@/lib/resumenContenido'
import { getAllSeries } from '@/services/series'
import { getAllObras } from '@/services/obras'
import { getAllArticulos } from '@/services/articulos'
import { getAllEventos } from '@/services/eventos'
import { getAllCriticas } from '@/services/criticas'

export const metadata = { title: 'Inicio · ENTESCULTOR' }

async function Contenido () {
  const [series, obras, articulos, eventos, criticas] = await Promise.all([
    getAllSeries(),
    getAllObras(),
    getAllArticulos(),
    getAllEventos(),
    getAllCriticas()
  ])

  return <ResumenContenido {...resumirContenido({ series, obras, articulos, eventos, criticas })} />
}

// Pantalla de inicio del panel (#64). El contenido se resume en el servidor y llega cuando está
// listo, sin frenar al resto; las estadísticas las pide el navegador, porque cambian con el periodo.
export default async function InicioPage () {
  await exigirSesion()

  return (
    <Dashboard>
      <Suspense fallback={<CargaContenido />}>
        <Contenido />
      </Suspense>
    </Dashboard>
  )
}
