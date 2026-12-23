import React from 'react'
import PaginaEntrada, { metadatosEntrada } from '@/components/entradas/paginaEntrada'

export const generateMetadata = ({ params }) => metadatosEntrada('criticas', params)

export default function Critica ({ params }) {
  return <PaginaEntrada seccion='criticas' params={params} />
}
