import React from 'react'
import styles from '@/styles/gestion.module.css'

export default function GestionLayout ({ children }) {
  return (
    <html lang='es'>
      <head>
        <title>ENTESCULTOR</title>
        <meta name='description' content='Página de esculturas de Indalecio Pérez Entrena' />
        <meta charSet='utf-8' />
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
