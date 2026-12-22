import React from 'react'
import styles from '@/styles/gestion.module.css'
import Gestion from '@/components/gestion'
import { exigirSesion } from '@/lib/sesionServidor'
import { getAllSeries } from '@/services/series'
import { getAllObras } from '@/services/obras'
import { getAutor } from '@/services/autor'
import { getAllArticulos } from '@/services/articulos'
import { getAllEventos } from '@/services/eventos'
import { getAllCriticas } from '@/services/criticas'

export const metadata = { title: 'Contenido · ENTESCULTOR' }

// ?accion=crear-obra abre directamente ese formulario (accesos rápidos y avisos del dashboard, #64)
export default async function ContenidoPage ({ searchParams }) {
  await exigirSesion()

  const [{ accion }, series, obras, autor, articulos, eventos, criticas] = await Promise.all([
    searchParams,
    getAllSeries(),
    getAllObras(),
    getAutor(),
    getAllArticulos(),
    getAllEventos(),
    getAllCriticas()
  ])

  return (
    <div className={styles.contenido}>
      <div className={styles.pagina}>
        <h1>GESTIÓN</h1>
        <div>
          <Gestion
            key={accion}
            accionInicial={accion}
            initialSeries={series}
            initialObras={obras}
            initialAutor={autor}
            initialArticulos={articulos}
            initialEventos={eventos}
            initialCriticas={criticas}
          />
        </div>
      </div>
    </div>
  )
}
