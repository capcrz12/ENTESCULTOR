import React from 'react'
import styles from '@/styles/panel.module.css'

export default function Bloque ({ titulo, nota, ancho = false, children }) {
  return (
    <section className={`${styles.bloque} ${ancho ? styles.ancho : ''}`}>
      <h2>{titulo}</h2>
      {nota && <p className={styles.nota}>{nota}</p>}
      {children}
    </section>
  )
}
