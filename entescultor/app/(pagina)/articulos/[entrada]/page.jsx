import React from 'react'
import PaginaEntrada, { metadatosEntrada, paginasEntradas } from '@/components/entradas/paginaEntrada'

export const generateStaticParams = () => paginasEntradas('articulos')

export const generateMetadata = ({ params }) => metadatosEntrada('articulos', params)

export default function Articulo ({ params }) {
  return <PaginaEntrada seccion='articulos' params={params} />
}
