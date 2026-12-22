import React from 'react'
import styles from '@/styles/panel.module.css'

// Lo que se ve en lugar de las estadísticas cuando fallan
export function ErrorDatos ({ error, reintentar }) {
  return (
    <div className={styles.bloque} role='alert'>
      <p>{error.response?.data?.error || 'No se han podido cargar las estadísticas.'}</p>
      <button type='button' className={styles.boton} onClick={reintentar}>Reintentar</button>
    </div>
  )
}

export function Cargando () {
  return <div className={styles.bloque} role='status'>Cargando las estadísticas…</div>
}
