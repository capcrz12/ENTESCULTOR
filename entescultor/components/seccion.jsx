import React from 'react'
import styles from '@/styles/seccion.module.css'

export function Seccion ({ titulo, info }) {
  const nombre = decodeURI(titulo)

  return (
    <div className={styles.presentacion}>
      <h1 className={styles.indalecio}>{nombre}</h1>
      <div className={styles.info_titulo}>{info}</div>
    </div>
  )
}
