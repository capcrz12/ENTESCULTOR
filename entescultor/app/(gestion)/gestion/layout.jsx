import React from 'react'
import styles from '@/styles/gestion.module.css'

export const metadata = {
  title: 'Gestión · ENTESCULTOR',
  description: 'Panel de gestión de la web de Indalecio Pérez Entrena',
}

// viewport-fit=cover hace que env(safe-area-inset-*) funcione con la barra de gestos del móvil
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function GestionLayout ({ children }) {
  return (
    <html lang='es'>
      <head>
        <link rel='shortcut icon' href='#' />
        {/* Las mismas letras que la web pública */}
        <link href='https://fonts.googleapis.com/css2?family=Crimson+Text:wght@600&family=Roboto:wght@400;500&display=swap' rel='stylesheet' />
      </head>
      <body className={styles.layout}>
        {children}
      </body>
    </html>
  )
}
