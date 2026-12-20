import styles from '@/styles/seccion.module.css'
import React from 'react'
import { getAutor } from '@/services/autor'
import ImagenCarga from './skeleton/imagenCarga'

export default async function ListaAutor() {
  const autor = await getAutor()

  return (
    <div className={styles.autor_container}>
      <div className={styles.texto}>{autor[0].texto}</div>
      <div className={styles.pie}>
        <ImagenCarga
          alt="Indalecio Pérez Entrena"
          src={`${autor[0].image}`}
          className={styles.imagenAutor}
        />
      </div>
    </div>
  )
}
