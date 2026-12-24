import React, { Suspense } from 'react'
import { notFound } from 'next/navigation'
import Ficha from '@/components/panel/ficha'
import ListadoObras from '@/components/panel/listadoObras'
import ListadoPorAnio from '@/components/panel/listadoPorAnio'
import ListadoSeries from '@/components/panel/listadoSeries'
import { CabeceraListado, CargaFicha, CargaListado } from '@/components/panel/carga'
import { getProporciones } from '@/services/proporciones'
import { anioDe, cargarEntidad, idSerie, ordenarObras, ordenarPorFecha } from '@/lib/datosPanel'
import { ENTIDADES, esEntidad, mayuscula } from '@/lib/entidades'
import { leerFechaEvento } from '@/lib/fechas'
import { exigirSesion } from '@/lib/sesionServidor'
import { juntarTrayectoria } from '@/lib/trayectoria'

export async function generateMetadata ({ params }) {
  const { entidad } = await params
  return { title: `${ENTIDADES[entidad]?.nombre ?? 'Panel'} · ENTESCULTOR` }
}

async function Contenido ({ entidad }) {
  if (entidad === 'autor') {
    const [autor] = await cargarEntidad('autor')
    return autor ? <Ficha entidad='autor' elemento={autor} /> : <p>Todavía no hay datos del autor.</p>
  }

  if (entidad === 'obras') {
    const [obras, series] = await Promise.all([cargarEntidad('obras'), cargarEntidad('series')])
    // La proporción de cada portada reserva su sitio: las hileras no saltan al cargar las fotos.
    // Quedan guardadas en la caché; si la primera vez tardan, la lista no las espera.
    const proporciones = await Promise.race([
      getProporciones(obras.map((obra) => obra.images?.[0])),
      new Promise((resolve) => setTimeout(resolve, 1000, [])),
    ])
    const piezas = obras.map((obra, i) => ({
      id: obra.id, titulo: obra.title, material: obra.material, serieId: idSerie(obra), foto: obra.images?.[0], proporcion: proporciones[i],
    }))
    return <ListadoObras obras={ordenarObras(piezas, series)} series={series.map(({ id, name }) => ({ id, name }))} />
  }

  if (entidad === 'series') {
    const series = await cargarEntidad('series')
    return <ListadoSeries series={series.map(({ id, name, image, obras }) => ({ id, name, image, obras: obras.length }))} />
  }

  if (entidad === 'trayectoria') {
    const todo = juntarTrayectoria(...await Promise.all(['trayectoria', 'eventos', 'articulos'].map(cargarEntidad)))
    const elementos = todo.map((elemento) => ({
      id: elemento.id,
      entidad: elemento.entidad,
      titulo: elemento.title,
      texto: elemento.entidad === 'trayectoria' ? elemento.descripcion : mayuscula(ENTIDADES[elemento.entidad].una),
      foto: elemento.images?.[0] || elemento.image,
      anio: elemento.periodo,
      fecha: leerFechaEvento(elemento.fecha),
    }))
    return <ListadoPorAnio entidad='trayectoria' elementos={elementos} />
  }

  const { titulo, campos } = ENTIDADES[entidad]
  const largo = campos.find(({ tipo }) => tipo === 'largo').campo
  const elementos = ordenarPorFecha(await cargarEntidad(entidad)).map((elemento) => ({
    id: elemento.id,
    titulo: elemento[titulo],
    texto: elemento[largo]?.slice(0, 300),
    foto: elemento.images?.[0] || elemento.image,
    anio: anioDe(elemento),
    fecha: leerFechaEvento(elemento.fecha),
  }))
  return <ListadoPorAnio entidad={entidad} elementos={elementos} />
}

// Lista de una sección del panel (#34, #35). El autor es único: va directo a su ficha.
export default async function SeccionPage ({ params }) {
  await exigirSesion()
  const { entidad } = await params
  if (!esEntidad(entidad)) notFound()

  return (
    <>
      <CabeceraListado entidad={entidad} />
      <Suspense key={entidad} fallback={entidad === 'autor' ? <CargaFicha /> : <CargaListado entidad={entidad} />}>
        <Contenido entidad={entidad} />
      </Suspense>
    </>
  )
}
