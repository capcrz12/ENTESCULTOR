import React from 'react'
import PaginaEntidad from '@/components/paginaEntidad'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Obras · ENTESCULTOR' }

export default async function GestionObrasPage ({ searchParams }) {
  await exigirSesion()
  const { accion } = await searchParams
  return <PaginaEntidad entidad='obras' accion={accion} />
}
