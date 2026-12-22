'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import Bloque from './estadisticas/bloque'
import GraficaDias from './estadisticas/graficaDias'
import ListaBarras from './estadisticas/listaBarras'
import SelectorPeriodo from './estadisticas/selectorPeriodo'
import Tarjeta from './estadisticas/tarjeta'
import { ErrorDatos } from './estadisticas/aviso'
import { CargaDetalleObra } from './estadisticas/skeletons'
import { useDatos } from './estadisticas/useDatos'
import { getEstadisticasObra } from '@/services/estadisticas'
import { fechaEnMadrid } from '@/lib/fechas'
import { mayuscula, rutaEntidad } from '@/lib/entidades'
import { miniaturaCloudinary } from '@/lib/cloudinary'
import {
  agrupar, aLista, calcularPeriodo, desdePrimerDia, duracion, nombreFuente, numero, variacion,
} from '@/lib/formatoEstadisticas'

const cargar = async (id, dias) => {
  const { actual, anterior } = calcularPeriodo(dias, fechaEnMadrid())
  const [ahora, antes] = await Promise.all([getEstadisticasObra(id, actual), getEstadisticasObra(id, anterior)])
  return { ahora, antes }
}

// Estadísticas de una obra (#64): las visitas a su página (#42), sus fotos ampliadas y las visitas
// de su serie, con su origen.
export default function DetalleObra ({ id }) {
  const [dias, setDias] = useState(30)
  const { datos, error, cargando, reintentar } = useDatos(`${id}|${dias}`, () => cargar(id, dias))
  const obra = datos?.ahora.obra

  return (
    <>
      <div className={styles.miga}>
        <Link href='/gestion' className={styles.enlace}>Volver al inicio</Link>
        <div><Link href={rutaEntidad('obras', id)} className={styles.enlace}>Ver la ficha</Link></div>
      </div>
      <div className={styles.cabecera}>
        <div className={styles.tituloObra}>
          {obra?.image && <img src={miniaturaCloudinary(obra.image, 72)} alt='' width='72' height='72' />}
          <div>
            <h1>{obra ? mayuscula(obra.title) : 'Estadísticas de la obra'}</h1>
            {obra && <p className={styles.nota}>{datos.ahora.serie ? `Serie ${datos.ahora.serie.name}` : 'Sin serie: no se ve en la web'}</p>}
          </div>
        </div>
      </div>
      <div className={styles.filtros}>
        <SelectorPeriodo dias={dias} setDias={setDias} />
      </div>
      <div className={cargando && datos ? styles.atenuado : undefined} aria-busy={cargando}>
        {error ? <ErrorDatos error={error} reintentar={reintentar} /> : !datos ? <CargaDetalleObra /> : <Detalle {...datos} />}
      </div>
    </>
  )
}

function Detalle ({ ahora, antes }) {
  const { primerDia, serie } = ahora
  const { puntos, semanal } = agrupar(desdePrimerDia(ahora.porDia, primerDia), 'imagenesAmpliadas')
  const titulo = `Fotos ampliadas por ${semanal ? 'semana' : 'día'}`
  const cambio = (valor, previo) => variacion(valor, previo, primerDia, antes.desde)

  return (
    <>
      <div className={styles.cifras}>
        <Tarjeta nombre='visitas a su página' valor={numero(ahora.vistas)} cambio={cambio(ahora.vistas, antes.vistas)} />
        <Tarjeta
          nombre='fotos ampliadas'
          valor={numero(ahora.imagenesAmpliadas)}
          cambio={cambio(ahora.imagenesAmpliadas, antes.imagenesAmpliadas)}
        />
        {serie && (
          <>
            <Tarjeta nombre='visitas a su serie' valor={numero(serie.vistas)} cambio={cambio(serie.vistas, antes.serie?.vistas)} />
            <Tarjeta nombre='de media en la serie' valor={duracion(serie.tiempoMedio)} cambio={cambio(serie.tiempoMedio, antes.serie?.tiempoMedio)} />
          </>
        )}
      </div>
      <div className={styles.rejillaBloques}>
        <Bloque titulo={titulo} ancho>
          {puntos.length
            ? <GraficaDias puntos={puntos} unidad={['foto ampliada', 'fotos ampliadas']} titulo={titulo} />
            : <p>Aún no hay visitas registradas: los datos aparecerán en unos días.</p>}
        </Bloque>
        {serie && (
          <Bloque titulo='De dónde llegan a su serie' nota='Visitas que empiezan en la página de la serie' ancho>
            {Object.keys(serie.porFuente).length
              ? <ListaBarras elementos={aLista(serie.porFuente, nombreFuente)} porcentaje />
              : <p>Ninguna visita ha empezado en esta serie en este periodo.</p>}
          </Bloque>
        )}
      </div>
    </>
  )
}
