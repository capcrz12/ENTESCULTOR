import React from 'react'
import PaginaEntidad from '@/components/paginaEntidad'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Críticas · ENTESCULTOR' }

export default async function GestionCriticasPage ({ searchParams }) {
  await exigirSesion()
  const { accion } = await searchParams
  return <PaginaEntidad entidad='criticas' accion={accion} />
}
