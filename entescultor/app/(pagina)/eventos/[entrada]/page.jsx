import React from 'react'
import PaginaEntrada, { metadatosEntrada } from '@/components/entradas/paginaEntrada'

export const generateMetadata = ({ params }) => metadatosEntrada('eventos', params)

export default function Evento ({ params }) {
  return <PaginaEntrada seccion='eventos' params={params} />
}
