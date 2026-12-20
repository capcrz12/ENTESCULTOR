import React from 'react'
import ListaObras from '@/components/listaObras'
import { Seccion } from '@/components/seccion'
import Back from '@/components/back'
import styles from '@/styles/obras.module.css'

export default async function Obras ({ params }) {
  const { name } = params

  return (
    <div className={styles.pagina}>
      <Back url='/series' />
      <Seccion titulo={name} info='' />
      <ListaObras name={name} />
    </div>
  )
}
