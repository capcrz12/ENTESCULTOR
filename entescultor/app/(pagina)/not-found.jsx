import React from 'react'
import Link from 'next/link'
import styles from '@/styles/noEncontrada.module.css'

export const metadata = { title: 'Página no encontrada' }

// Página 404 de la web pública: la muestran notFound() y las URL que no existen
export default function NoEncontrada () {
  return (
    <section className={styles.contenedor}>
      <p className={styles.codigo}>404</p>
      <h1 className={styles.titulo}>Esta página no existe</h1>
      <p className={styles.texto}>
        Puede que la dirección esté mal escrita o que el contenido se haya movido.
      </p>
      <nav className={styles.enlaces} aria-label='Seguir en la web'>
        <Link href='/' className={styles.enlace}>Volver al inicio</Link>
        <span className={styles.separador} />
        <Link href='/series' className={styles.enlace}>Ver las obras</Link>
      </nav>
    </section>
  )
}
