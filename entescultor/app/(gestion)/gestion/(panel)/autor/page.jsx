import React from 'react'
import PaginaEntidad from '@/components/paginaEntidad'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Autor · ENTESCULTOR' }

export default async function GestionAutorPage ({ searchParams }) {
  await exigirSesion()
  const { accion } = await searchParams
  return <PaginaEntidad entidad='autor' accion={accion} />
}
