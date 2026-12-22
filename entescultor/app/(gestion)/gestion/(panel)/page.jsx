import React from 'react'
import Dashboard from '@/components/dashboard'
import ResumenContenido from '@/components/resumenContenido'
import { exigirSesion } from '@/lib/sesionServidor'
import { resumirContenido } from '@/lib/resumenContenido'
import { getAllSeries } from '@/services/series'
import { getAllObras } from '@/services/obras'
import { getAllArticulos } from '@/services/articulos'
import { getAllEventos } from '@/services/eventos'
import { getAllCriticas } from '@/services/criticas'

export const metadata = { title: 'Inicio · ENTESCULTOR' }

// Pantalla de inicio del panel (#64). El contenido se resume en el servidor; las estadísticas
// las pide el navegador, porque cambian con el selector de periodo.
export default async function InicioPage () {
  await exigirSesion()

  const [series, obras, articulos, eventos, criticas] = await Promise.all([
    getAllSeries(),
    getAllObras(),
    getAllArticulos(),
    getAllEventos(),
    getAllCriticas()
  ])

  return (
    <Dashboard>
      <ResumenContenido {...resumirContenido({ series, obras, articulos, eventos, criticas })} />
    </Dashboard>
  )
}
