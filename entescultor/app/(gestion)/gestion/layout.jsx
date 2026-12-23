import React from 'react'
import { fuentes } from '@/lib/fuentes'
import styles from '@/styles/gestion.module.css'

export const metadata = {
  title: 'Gestión · ENTESCULTOR',
  description: 'Panel de gestión de la web de Indalecio Pérez Entrena',
  robots: { index: false },
}

// viewport-fit=cover hace que env(safe-area-inset-*) funcione con la barra de gestos del móvil
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function GestionLayout ({ children }) {
  return (
    <html lang='es' className={fuentes}>
      <body className={styles.layout}>
        {children}
      </body>
    </html>
  )
}
