import React, { Suspense } from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import GestorEntidad from './gestorEntidad'
import { CargaEntidad } from './estadisticas/skeletons'
import { ACCIONES, ACCION_INICIAL, ENTIDADES, rutaEntidad } from '@/lib/entidades'
import { getAllSeries } from '@/services/series'
import { getAllObras } from '@/services/obras'
import { getAutor } from '@/services/autor'
import { getAllArticulos } from '@/services/articulos'
import { getAllEventos } from '@/services/eventos'
import { getAllCriticas } from '@/services/criticas'

// Lo que necesita cada sección, y nada más
const CARGAR = {
  obras: async () => {
    const [obras, series] = await Promise.all([getAllObras(), getAllSeries()])
    return { obras, series }
  },
  series: async () => ({ series: await getAllSeries() }),
  articulos: async () => ({ articulos: await getAllArticulos() }),
  eventos: async () => ({ eventos: await getAllEventos() }),
  criticas: async () => ({ criticas: await getAllCriticas() }),
  autor: async () => ({ autor: await getAutor() }),
}

async function Contenido ({ entidad, accion }) {
  return <GestorEntidad entidad={entidad} accion={accion} datos={await CARGAR[entidad]()} />
}

// Página de una sección del panel (#34). La acción va en la URL (?accion=crear), así que el botón
// «Atrás» del navegador funciona y se puede enlazar directamente a un formulario.
export default function PaginaEntidad ({ entidad, accion: pedida }) {
  const { nombre, singular, acciones } = ENTIDADES[entidad]
  const valida = acciones.includes(pedida) || (entidad === 'obras' && pedida === 'sin-serie')
  const accion = valida ? pedida : ACCION_INICIAL

  return (
    <main className={styles.panel}>
      <h1>{nombre}</h1>
      {acciones.length > 1 && (
        <nav className={styles.pestanas} aria-label={`Acciones de ${nombre.toLowerCase()}`}>
          {acciones.map((clave) => (
            <Link
              key={clave}
              href={rutaEntidad(entidad, clave)}
              aria-label={`${ACCIONES[clave]} ${singular}`}
              aria-current={clave === accion ? 'page' : undefined}
            >
              {ACCIONES[clave]}
            </Link>
          ))}
        </nav>
      )}
      <Suspense key={accion} fallback={<CargaEntidad />}>
        <Contenido entidad={entidad} accion={accion} />
      </Suspense>
    </main>
  )
}
