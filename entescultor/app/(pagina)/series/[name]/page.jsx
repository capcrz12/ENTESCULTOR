import React from 'react'
import { notFound } from 'next/navigation'
import ListaObras from '@/components/listaObras'
import { getObrasBySerie } from '@/services/obras'
import { getProporciones } from '@/services/proporciones'

export default async function Obras ({ params }) {
  const { name } = await params
  const obras = await getObrasBySerie(name)
  if (!obras) notFound()

  // Proporción de cada foto: con ella se reserva su sitio antes de que llegue (#89)
  const conProporciones = await Promise.all(obras.map(async (obra) => ({
    ...obra,
    proporciones: await getProporciones(obra.images),
  })))

  return <ListaObras serie={decodeURIComponent(name)} obras={conProporciones} />
}
