import React from 'react'
import styles from '@/styles/panel.module.css'

// Una cifra con su variación (en %) respecto al periodo anterior; null si no se puede comparar
export default function Tarjeta ({ nombre, valor, cambio = null, detalle }) {
  const sentido = cambio > 0 ? 'sube' : cambio < 0 ? 'baja' : 'igual'
  return (
    <div className={styles.tarjeta}>
      <span className={styles.tarjetaNombre}>{nombre}</span>
      <strong className={styles.cifra}>{valor}</strong>
      {cambio !== null && (
        <span className={`${styles.cambio} ${styles[sentido]}`}>
          {{ sube: '▲ +', baja: '▼ −', igual: '= ' }[sentido]}{Math.abs(cambio)} %
        </span>
      )}
      {detalle && <span className={styles.nota}>{detalle}</span>}
    </div>
  )
}
