import styles from '@/styles/seccion.module.css'
import React from 'react'
import { getAutor } from '@/services/autor'
import DatosEstructurados from './datosEstructurados'
import ImagenCarga from './skeleton/imagenCarga'
import { imagenCloudinary } from '@/lib/cloudinary'
import { datosAutor } from '@/lib/datosEstructurados'

export default async function ListaAutor() {
  const autor = await getAutor()

  return (
    <div className={styles.autor_container}>
      <DatosEstructurados datos={datosAutor(autor[0])} />
      <div className={styles.texto}>{autor[0].texto}</div>
      <div className={styles.pie}>
        <ImagenCarga
          alt="Indalecio Pérez Entrena"
          {...imagenCloudinary(autor[0].image, '50vw')}
          className={styles.imagenAutor}
        />
      </div>
    </div>
  )
}
