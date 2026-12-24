import React from 'react'
import { notFound } from 'next/navigation'
import ListaObras from '@/components/listaObras'
import { mayuscula } from '@/lib/entidades'
import { metadatos, resumir } from '@/lib/metadatos'
import { rutaSerie } from '@/lib/obra'
import { getObrasBySerie } from '@/services/obras'
import { getProporcion } from '@/services/proporciones'
import { getAllSeries } from '@/services/series'

// Las páginas que se dejan hechas al desplegar (#51). Las que se creen después se hacen en su primera visita.
export const generateStaticParams = async () => (await getAllSeries()).map(({ name }) => ({ name }))

// Next hace una sola petición aunque la página pida lo mismo
export async function generateMetadata ({ params }) {
  const { name } = await params
  const obras = await getObrasBySerie(name)
  if (!obras) notFound()

  const serie = decodeURIComponent(name)
  const { descripcion, image } = obras[0]?.serieId ?? {}
  const titulos = obras.map(({ title }) => mayuscula(title)).join(', ')
  return metadatos({
    titulo: `Serie ${mayuscula(serie)}`,
    descripcion: resumir(descripcion || `Esculturas de Indalecio Pérez Entrena de la serie ${mayuscula(serie)}${titulos && `: ${titulos}`}`),
    ruta: rutaSerie(serie),
    imagen: image,
  })
}

export default async function Obras ({ params }) {
  const { name } = await params
  const obras = await getObrasBySerie(name)
  if (!obras) notFound()

  // Proporción de cada portada: con ella se reserva su sitio antes de que llegue (#89)
  const conProporcion = await Promise.all(obras.map(async (obra) => ({
    ...obra,
    serieId: undefined, // el cliente no la usa
    proporcion: await getProporcion(obra.images[0]),
  })))

  // La descripción de la serie viene en cada obra (#125)
  return <ListaObras serie={decodeURIComponent(name)} descripcion={obras[0]?.serieId?.descripcion} obras={conProporcion} />
}
