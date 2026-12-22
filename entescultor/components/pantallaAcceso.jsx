import React from 'react'
import Image from 'next/image'
import styles from '@/styles/gestion.module.css'
import foto from '@/public/fondos/acceso.jpg'

// Marco de las pantallas sin sesión: el acceso al panel y la nueva contraseña
export default function PantallaAcceso ({ children }) {
  return (
    <main className={styles.acceso}>
      <div className={styles.foto}>
        <Image src={foto} alt='' fill priority sizes='(min-width: 821px) 55vw, 100vw' />
      </div>
      {children}
    </main>
  )
}
