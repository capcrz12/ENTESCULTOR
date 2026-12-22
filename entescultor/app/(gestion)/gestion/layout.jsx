import React from 'react'
import styles from '@/styles/gestion.module.css'

export const metadata = {
  title: 'Gestión · ENTESCULTOR',
  description: 'Panel de gestión de la web de Indalecio Pérez Entrena',
}

export default function GestionLayout ({ children }) {
  return (
    <html lang='es'>
      <head>
        <link rel='shortcut icon' href='#' />
      </head>
      <body className={styles.layout}>
        <div>{children}</div>
      </body>
    </html>

  )
}
