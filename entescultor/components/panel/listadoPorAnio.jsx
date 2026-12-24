'use client'

import React from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import { useMemoria } from './memoriaListados'
import { miniaturaCloudinary } from '@/lib/cloudinary'
import { ENTIDADES, normalizar, rutaEntidad } from '@/lib/entidades'
import { fechaDiaMes } from '@/lib/fechas'

// Eventos, artículos, críticas y trayectoria: una fila por elemento, agrupados por año (#35). En la trayectoria
// (#54) hay también eventos y artículos: llevan su `entidad`, dicen lo que son y abren su propia ficha.
export default function ListadoPorAnio ({ entidad, elementos }) {
  const [{ texto }, filtrar] = useMemoria(entidad, { texto: '' })
  const { nombre, una, la } = ENTIDADES[entidad]
  const nombres = nombre.toLowerCase()

  if (!elementos.length) {
    return (
      <p className={styles.vacio}>
        Todavía no hay {una}s. <Link href={rutaEntidad(entidad, 'nuevo')}>Añade {la === 'la' ? 'la primera' : 'el primero'}</Link>
      </p>
    )
  }

  const busca = normalizar(texto.trim())
  const anios = new Map()
  for (const e of elementos) {
    if (!normalizar(`${e.titulo} ${e.texto || ''} ${e.anio}`).includes(busca)) continue
    anios.set(e.anio, [...(anios.get(e.anio) || []), e])
  }

  return (
    <>
      <div className={styles.herramientas}>
        <input
          type='search'
          placeholder='Buscar'
          aria-label={`Buscar en ${nombres}`}
          value={texto}
          onChange={(event) => filtrar({ texto: event.target.value })}
        />
      </div>

      {[...anios].map(([anio, suyos]) => (
        <section key={anio} className={styles.anio}>
          <h2>{anio || 'Sin fecha'}</h2>
          <ul>
            {suyos.map((e) => (
              <li key={e.id}>
                <Link href={rutaEntidad(e.entidad || entidad, e.id)} className={styles.filaListado}>
                  <time dateTime={e.fecha || undefined}>{e.fecha && fechaDiaMes(e.fecha)}</time>
                  <span>
                    <b>{e.titulo || 'Sin título'}</b>
                    {e.texto && <small>{e.texto}</small>}
                  </span>
                  {e.foto && <img src={miniaturaCloudinary(e.foto, 84)} alt='' width='84' height='60' loading='lazy' />}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {!anios.size && (
        <p className={styles.vacio} role='status'>
          No hay resultados. <button type='button' onClick={() => filtrar({ texto: '' })}>Quitar la búsqueda</button>
        </p>
      )}
    </>
  )
}
