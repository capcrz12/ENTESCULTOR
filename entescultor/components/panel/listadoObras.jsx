'use client'

import React from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import PiezaObra from './piezaObra'
import { useMemoria } from './memoriaListados'
import { mayuscula, normalizar, rutaEntidad } from '@/lib/entidades'

const SIN_SERIE = { id: '', name: 'Sin serie' }
const SIN_FILTROS = { texto: '', serie: 'todas' }

// Todas las obras, agrupadas por series (#35). Las que no tienen serie van primero, avisando.
export default function ListadoObras ({ obras, series }) {
  const [{ texto, serie: elegida }, filtrar] = useMemoria('obras', SIN_FILTROS)

  if (!obras.length) return <p className={styles.vacio}>Todavía no hay obras. <Link href={rutaEntidad('obras', 'nuevo')}>Añade la primera</Link></p>

  const nombres = new Map(series.map(({ id, name }) => [id, name]))
  // Una obra cuya serie ya no existe también está sin serie
  const deSerie = (id) => obras.filter((obra) => (nombres.has(obra.serieId) ? obra.serieId : '') === id)
  const salas = [SIN_SERIE, ...series].map((serie) => ({ ...serie, todas: deSerie(serie.id) }))

  const busca = normalizar(texto.trim())
  const visibles = salas
    .filter(({ id }) => elegida === 'todas' || id === elegida)
    .map((sala) => ({
      ...sala,
      obras: sala.todas.filter((obra) => normalizar(`${obra.titulo} ${obra.material || ''} ${sala.id && sala.name}`).includes(busca)),
    }))
    .filter((sala) => sala.obras.length)

  return (
    <>
      <div className={styles.herramientas}>
        <input
          type='search'
          placeholder='Buscar por nombre o material'
          aria-label='Buscar obras'
          value={texto}
          onChange={(event) => filtrar({ texto: event.target.value })}
        />
        <select aria-label='Serie' value={elegida} onChange={(event) => filtrar({ serie: event.target.value })}>
          <option value='todas'>Todas las series ({obras.length})</option>
          {salas.filter(({ id, todas }) => id || todas.length).map(({ id, name, todas }) => (
            <option key={id} value={id}>{mayuscula(name)} ({todas.length})</option>
          ))}
        </select>
      </div>

      {visibles.map(({ id, name, obras }) => (
        <section key={id} className={styles.sala}>
          <header>
            <h2>{mayuscula(name)}</h2>
            <span>{id ? obras.length : 'No se ven en la web hasta que elijas su serie'}</span>
            {id && <Link href={rutaEntidad('series', id)}>Ver la serie</Link>}
          </header>
          <ul className={styles.hilera}>
            {obras.map((obra) => <PiezaObra key={obra.id} {...obra} />)}
          </ul>
        </section>
      ))}

      {!visibles.length && (
        <p className={styles.vacio} role='status'>
          Ninguna obra coincide. <button type='button' onClick={() => filtrar(SIN_FILTROS)}>Quitar los filtros</button>
        </p>
      )}
    </>
  )
}
