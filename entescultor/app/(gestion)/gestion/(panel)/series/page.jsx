import React from 'react'
import PaginaEntidad from '@/components/paginaEntidad'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Series · ENTESCULTOR' }

export default async function GestionSeriesPage ({ searchParams }) {
  await exigirSesion()
  const { accion } = await searchParams
  return <PaginaEntidad entidad='series' accion={accion} />
}
