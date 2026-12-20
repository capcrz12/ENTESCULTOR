import React from 'react'
import { notFound } from 'next/navigation'
import ListaObras from '@/components/listaObras'
import { getObrasBySerie } from '@/services/obras'

export default async function Obras ({ params }) {
  const { name } = params
  const obras = await getObrasBySerie(name)
  if (!obras) notFound()

  return <ListaObras serie={decodeURIComponent(name)} obras={obras} />
}
