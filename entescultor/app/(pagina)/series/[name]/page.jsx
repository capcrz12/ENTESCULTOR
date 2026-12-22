import React from 'react'
import { notFound } from 'next/navigation'
import ListaObras from '@/components/listaObras'
import { getObrasBySerie } from '@/services/obras'
import { getProporcion } from '@/services/proporciones'

export default async function Obras ({ params }) {
  const { name } = await params
  const obras = await getObrasBySerie(name)
  if (!obras) notFound()

  // Proporción de cada portada: con ella se reserva su sitio antes de que llegue (#89)
  const conProporcion = await Promise.all(obras.map(async (obra) => ({
    ...obra,
    proporcion: await getProporcion(obra.images[0]),
  })))

  return <ListaObras serie={decodeURIComponent(name)} obras={conProporcion} />
}
