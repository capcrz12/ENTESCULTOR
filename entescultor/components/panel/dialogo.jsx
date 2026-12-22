'use client'

import React, { useEffect, useId, useRef } from 'react'
import styles from '@/styles/panel.module.css'

// Ventana de confirmación. Se muestra al montarla; con Escape o pulsando fuera llama a alCerrar.
export default function Dialogo ({ titulo, alCerrar, children }) {
  const dialogo = useRef(null)
  const id = useId()

  useEffect(() => {
    const { current } = dialogo
    current.showModal()
    return () => current.close()
  }, [])

  return (
    <dialog
      ref={dialogo}
      className={styles.dialogo}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault()
        alCerrar()
      }}
      onClick={(event) => event.target === dialogo.current && alCerrar()}
    >
      <div>
        <h2 id={id}>{titulo}</h2>
        {children}
      </div>
    </dialog>
  )
}
