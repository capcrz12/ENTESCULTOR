import React from 'react'
import PaginaEntrada, { metadatosEntrada } from '@/components/entradas/paginaEntrada'

export const generateMetadata = ({ params }) => metadatosEntrada('articulos', params)

export default function Articulo ({ params }) {
  return <PaginaEntrada seccion='articulos' params={params} />
}
