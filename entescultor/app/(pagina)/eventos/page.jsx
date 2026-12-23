import React from 'react'
import styles from '@/styles/seccion.module.css'
import stylesMain from '@/styles/main.module.css'
import ListaEventos from '@/components/listaEventos'
import { metadatos } from '@/lib/metadatos'

export const metadata = metadatos({
  titulo: 'Eventos',
  descripcion: 'Exposiciones, presentaciones y otros actos del escultor Indalecio Pérez Entrena, con fotos y vídeos.',
  ruta: '/eventos',
})

export default function Eventos () {
  return (
    <div>
      <div className={stylesMain.main}>
        <div className={styles.presentacion}>
          <div className={styles.indalecio}>Eventos</div>
          <div className={styles.info_autor} />
        </div>
        <div className={styles.marco}>
          <ListaEventos />
        </div>
      </div>
    </div>
  )
}
