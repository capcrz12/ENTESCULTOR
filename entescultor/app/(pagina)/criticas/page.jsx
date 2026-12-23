import React from 'react'
import ListaEntradas from '@/components/entradas/listaEntradas'
import { metadatos } from '@/lib/metadatos'

export const metadata = metadatos({
  titulo: 'Críticas',
  descripcion: 'Textos de críticos y artistas sobre la escultura de Indalecio Pérez Entrena.',
  ruta: '/criticas',
})

export default function Criticas () {
  return <ListaEntradas seccion='criticas' />
}
