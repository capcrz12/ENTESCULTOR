import React from 'react'
import styles from '@/styles/panel.module.css'

// Una cifra con su variación (en %) respecto al periodo anterior; null si no se puede comparar
export default function Tarjeta ({ nombre, valor, cambio = null, detalle }) {
  return (
    <div className={styles.cifra}>
      <strong>{valor}</strong>
      <span>{nombre}</span>
      {cambio !== null && (
        <small className={cambio ? styles.cambio : undefined}>
          {cambio > 0 ? `${cambio} % más` : cambio < 0 ? `${-cambio} % menos` : 'Igual'} que antes
        </small>
      )}
      {detalle && <small>{detalle}</small>}
    </div>
  )
}
