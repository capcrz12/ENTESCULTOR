'use client'

import React, { startTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import styles from '@/styles/panel.module.css'

// Si el backend no responde, el panel lo dice en lugar de parecer vacío
export default function ErrorPanel ({ error, reset }) {
  const router = useRouter()
  useEffect(() => console.error(error), [error])

  return (
    <div role='alert' className={styles.vacio}>
      <p>No se han podido cargar los datos. Comprueba la conexión e inténtalo de nuevo.</p>
      <button
        type='button'
        className={styles.boton}
        onClick={() => startTransition(() => {
          router.refresh()
          reset()
        })}
      >
        Reintentar
      </button>
    </div>
  )
}
