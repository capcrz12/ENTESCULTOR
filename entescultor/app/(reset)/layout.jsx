import React from 'react'
import { fuentes } from '@/lib/fuentes'
import styles from '@/styles/gestion.module.css'

export const metadata = {
  title: 'Contraseña nueva · ENTESCULTOR',
  robots: { index: false },
}

export default function GestionLayout ({ children }) {
  return (
    <html lang='es' className={fuentes}>
      <body className={styles.layout}>
        {children}
      </body>
    </html>
  )
}
