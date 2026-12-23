import React from 'react'
import ListaEntradas from '@/components/entradas/listaEntradas'
import { metadatos } from '@/lib/metadatos'

export const metadata = metadatos({
  titulo: 'Artículos',
  descripcion: 'Lo que ha publicado la prensa sobre el escultor Indalecio Pérez Entrena y sus exposiciones.',
  ruta: '/articulos',
})

export default function Articulos () {
  return <ListaEntradas seccion='articulos' />
}
