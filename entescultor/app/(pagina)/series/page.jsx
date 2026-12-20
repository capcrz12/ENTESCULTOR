import React from 'react'
import ListaSeries from '@/components/listaSeries'
import { Seccion } from '@/components/seccion'
import styles from '@/styles/series.module.css'

export default async function Series () {
  return (
    <div className={styles.pagina}>
      <Seccion titulo='Series' info='Selecciona la serie que quieres visualizar deslizando hacia abajo' />
      <ListaSeries />
    </div>
  )
}
