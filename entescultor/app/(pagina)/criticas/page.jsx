import React from 'react'
import styles from '@/styles/seccion.module.css'
import stylesMain from '@/styles/main.module.css'
import ListaCriticas from '@/components/listaCriticas'
import { metadatos } from '@/lib/metadatos'

export const metadata = metadatos({
  titulo: 'Críticas',
  descripcion: 'Textos de críticos y artistas sobre la escultura de Indalecio Pérez Entrena.',
  ruta: '/criticas',
})

export default function Criticas () {
  return (
    <div>
      <div className={stylesMain.main}>
        <div className={styles.presentacion}>
          <div className={styles.indalecio}>Críticas</div>
          <div className={styles.info_autor} />
        </div>
        <div className={styles.marco}>
          <ListaCriticas />
        </div>
      </div>
    </div>
  )
}
