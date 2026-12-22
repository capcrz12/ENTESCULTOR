import React from 'react'
import DetalleObra from '@/components/detalleObra'
import { exigirSesion } from '@/lib/sesionServidor'

export const metadata = { title: 'Estadísticas de la obra · ENTESCULTOR' }

export default async function DetalleObraPage ({ params }) {
  await exigirSesion()
  const { id } = await params
  return <DetalleObra id={id} />
}
