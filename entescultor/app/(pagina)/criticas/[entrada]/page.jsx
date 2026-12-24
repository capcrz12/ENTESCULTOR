import React from 'react'
import PaginaEntrada, { metadatosEntrada, paginasEntradas } from '@/components/entradas/paginaEntrada'

export const generateStaticParams = () => paginasEntradas('criticas')

export const generateMetadata = ({ params }) => metadatosEntrada('criticas', params)

export default function Critica ({ params }) {
  return <PaginaEntrada seccion='criticas' params={params} />
}
