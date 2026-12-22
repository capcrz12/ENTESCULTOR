import React, { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Ficha from '@/components/panel/ficha'
import { CargaFicha } from '@/components/panel/carga'
import { cargarEntidad, idSerie, ordenarObras, ordenarPorFecha } from '@/lib/datosPanel'
import { ENTIDADES, NUEVO, esEntidad, rutaEntidad } from '@/lib/entidades'
import { exigirSesion } from '@/lib/sesionServidor'

export async function generateMetadata ({ params }) {
  const { entidad, id } = await params
  const { nueva, una = 'Panel' } = ENTIDADES[entidad] ?? {}
  return { title: `${id === NUEVO ? nueva : `Modificar ${una}`} · ENTESCULTOR` }
}

async function Contenido ({ entidad, id, serieInicial }) {
  const [elementos, series] = await Promise.all([
    id === NUEVO ? [] : cargarEntidad(entidad),
    ['obras', 'series'].includes(entidad) ? cargarEntidad('series') : [],
  ])
  const opciones = series.map(({ id, name }) => ({ id, name }))

  if (id === NUEVO) return <Ficha entidad={entidad} series={opciones} serieInicial={serieInicial} />

  const orden = entidad === 'obras' ? ordenarObras(elementos, series) : entidad === 'series' ? elementos : ordenarPorFecha(elementos)
  const i = orden.findIndex((elemento) => elemento.id === id)
  if (i < 0) {
    const { la, una, nombre } = ENTIDADES[entidad]
    return <p>No se ha encontrado {la} {una}. Puede que se haya eliminado. <Link href={rutaEntidad(entidad)}>Volver a {nombre.toLowerCase()}</Link></p>
  }

  const elemento = entidad === 'obras' ? { ...orden[i], serieId: idSerie(orden[i]) } : orden[i]
  return (
    <Ficha
      key={id}
      entidad={entidad}
      elemento={elemento}
      series={opciones}
      anterior={orden[i - 1]?.id}
      siguiente={orden[i + 1]?.id}
    />
  )
}

// Ficha de un elemento (#36): la misma para añadir y para modificar
export default async function FichaPage ({ params, searchParams }) {
  await exigirSesion()
  const { entidad, id } = await params
  const { serie } = await searchParams
  if (!esEntidad(entidad) || entidad === 'autor') notFound()

  return (
    <Suspense key={id} fallback={<CargaFicha />}>
      <Contenido entidad={entidad} id={id} serieInicial={serie} />
    </Suspense>
  )
}
