import React from 'react'
import Image from 'next/image'
import fondo from '@/public/fondos/fondo.jpg'
import styles from '@/styles/velo.module.css'

/*
 * Para las páginas de scroll libre: en el escritorio, lo que pasa por detrás del menú se desvanece.
 * Lleva el mismo dibujo de fondo que el layout, en el mismo sitio. Con `fotos`, además, las fotos
 * aparecen poco a poco por el borde de abajo (página de una obra).
 */
export default function Velo ({ fotos = false }) {
  return [styles.velo, fotos && `${styles.velo} ${styles.fotos}`].filter(Boolean).map((clase) => (
    <div key={clase} className={clase} aria-hidden='true'>
      <Image className='imagen_fondo' src={fondo} alt='' sizes='78vmin' />
    </div>
  ))
}
