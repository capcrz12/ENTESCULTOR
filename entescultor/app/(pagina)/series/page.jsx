import React from 'react'
import ListaSeries from '@/components/listaSeries'
import { Seccion } from '@/components/seccion'
import Back from '@/components/back'
import styles from '@/styles/series.module.css'

export default async function Series () {
  return (
    <div className={styles.pagina}>
      <Back url='/' />
      <Seccion titulo='Series' info='Selecciona la serie que quieres visualizar deslizando hacia abajo' />
      <ListaSeries />
    </div>
  )
}
