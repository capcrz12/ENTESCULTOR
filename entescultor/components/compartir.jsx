'use client'

import React, { useEffect, useState } from 'react'
import styles from '@/styles/obra.module.css'

// Comparte la página: en pantallas táctiles abre el menú del teléfono; en las demás copia el enlace
export default function Compartir ({ titulo }) {
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(() => setAviso(''), 4000)
    return () => clearTimeout(espera)
  }, [aviso])

  const compartir = async () => {
    const url = window.location.origin + window.location.pathname
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: titulo, url })
        return
      } catch (error) {
        if (error.name === 'AbortError') return // ha cerrado el menú sin compartir
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setAviso('Enlace copiado')
    } catch {
      setAviso('No se ha podido copiar. Copia la dirección del navegador.')
    }
  }

  return (
    <div className={styles.compartir}>
      <button type='button' onClick={compartir}>Compartir</button>
      <span role='status'>{aviso}</span>
    </div>
  )
}
