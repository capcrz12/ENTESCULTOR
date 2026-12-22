import React from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import { fotoDeListado } from '@/lib/cloudinary'
import { mayuscula, rutaEntidad } from '@/lib/entidades'

// Una obra en una hilera: todas las fotos al mismo alto y enteras, sin recortar
export default function PiezaObra ({ id, titulo, foto, proporcion }) {
  return (
    <li>
      <Link href={rutaEntidad('obras', id)} className={styles.obra}>
        {foto
          ? <img src={fotoDeListado(foto)} alt='' loading='lazy' style={proporcion ? { aspectRatio: proporcion } : undefined} />
          : <span className={styles.sinFoto}>Sin foto</span>}
        <b>{mayuscula(titulo)}</b>
      </Link>
    </li>
  )
}
