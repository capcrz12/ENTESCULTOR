import React from 'react'
import ListaEntradas from '@/components/entradas/listaEntradas'
import { metadatos } from '@/lib/metadatos'

export const metadata = metadatos({
  titulo: 'Eventos',
  descripcion: 'Exposiciones, presentaciones y otros actos del escultor Indalecio Pérez Entrena, con fotos y vídeos.',
  ruta: '/eventos',
})

export default function Eventos () {
  return <ListaEntradas seccion='eventos' />
}
