import React from 'react'
import PaginaEntidad from '@/components/paginaEntidad'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Eventos · ENTESCULTOR' }

export default async function GestionEventosPage ({ searchParams }) {
  await exigirSesion()
  const { accion } = await searchParams
  return <PaginaEntidad entidad='eventos' accion={accion} />
}
