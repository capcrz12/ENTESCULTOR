import React from 'react'
import ListaObras from '@/components/listaObras'
import { Seccion } from '@/components/seccion'
import styles from '@/styles/obras.module.css'

export default async function Obras ({ params }) {
  const { name } = params

  return (
    <div className={styles.pagina}>
      <Seccion titulo={name} info='' />
      <ListaObras name={name} />
    </div>
  )
}
