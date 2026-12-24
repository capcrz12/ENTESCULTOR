import React from 'react'
import PaginaEntrada, { metadatosEntrada, paginasEntradas } from '@/components/entradas/paginaEntrada'

export const generateStaticParams = () => paginasEntradas('eventos')

export const generateMetadata = ({ params }) => metadatosEntrada('eventos', params)

export default function Evento ({ params }) {
  return <PaginaEntrada seccion='eventos' params={params} />
}
