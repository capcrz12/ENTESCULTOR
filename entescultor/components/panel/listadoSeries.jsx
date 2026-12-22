'use client'

import React from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import { useMemoria } from './memoriaListados'
import { fotoDeListado } from '@/lib/cloudinary'
import { mayuscula, rutaEntidad } from '@/lib/entidades'

const cuantas = (n) => n === 0 ? 'Sin obras' : n === 1 ? '1 obra' : `${n} obras`

export default function ListadoSeries ({ series }) {
  useMemoria('series', {})

  if (!series.length) return <p className={styles.vacio}>Todavía no hay series. <Link href={rutaEntidad('series', 'nuevo')}>Añade la primera</Link></p>

  return (
    <ul className={styles.series}>
      {series.map(({ id, name, image, obras }) => (
        <li key={id}>
          <Link href={rutaEntidad('series', id)} className={styles.serie}>
            <span>{image ? <img src={fotoDeListado(image)} alt='' loading='lazy' /> : 'Sin portada'}</span>
            <b>{mayuscula(name)}</b>
            <small>{cuantas(obras)}</small>
          </Link>
        </li>
      ))}
    </ul>
  )
}
