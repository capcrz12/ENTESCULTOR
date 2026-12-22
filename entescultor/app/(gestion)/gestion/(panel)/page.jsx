import React, { Suspense, cache } from 'react'
import Dashboard from '@/components/dashboard'
import { CargaContenido, CargaPendientes } from '@/components/estadisticas/skeletons'
import ResumenContenido, { Pendientes } from '@/components/resumenContenido'
import { exigirSesion } from '@/lib/sesionServidor'
import { resumirContenido } from '@/lib/resumenContenido'
import { cargarEntidad } from '@/lib/datosPanel'

export const metadata = { title: 'Inicio · ENTESCULTOR' }

// Con cache, los dos bloques que lo usan comparten las peticiones
const cargarResumen = cache(async () => {
  const [series, obras, articulos, eventos, criticas] = await Promise.all(
    ['series', 'obras', 'articulos', 'eventos', 'criticas'].map(cargarEntidad)
  )
  return resumirContenido({ series, obras, articulos, eventos, criticas })
})

async function PorCompletar () {
  const { pendientes } = await cargarResumen()
  return <Pendientes pendientes={pendientes} />
}

async function Contenido () {
  const { contadores, proximoEvento, actividad } = await cargarResumen()
  return <ResumenContenido contadores={contadores} proximoEvento={proximoEvento} actividad={actividad} />
}

// Pantalla de inicio del panel (#64). El contenido se resume en el servidor y llega cuando está
// listo, sin frenar al resto; las estadísticas las pide el navegador, porque cambian con el periodo.
export default async function InicioPage () {
  await exigirSesion()

  return (
    <Dashboard pendientes={<Suspense fallback={<CargaPendientes />}><PorCompletar /></Suspense>}>
      <Suspense fallback={<CargaContenido />}>
        <Contenido />
      </Suspense>
    </Dashboard>
  )
}
