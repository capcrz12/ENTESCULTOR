'use client'

import React, { useMemo, useState } from 'react'
import VisorImagenes from './visorImagenes'
import styles from '@/styles/carrusel.module.css'
import { registrarEvento } from '@/lib/estadisticas'

// Portada: el botón «play» abre el visor con todas las fotos de todas las obras en pase automático
export default function Carrusel ({ obras = [] }) {
  const [visor, setVisor] = useState(null)
  const imagenes = useMemo(
    () => obras.flatMap((obra) => (obra.images ?? []).map((src) => ({ src, alt: obra.title }))),
    [obras]
  )

  return (
    <div className={styles.carrusel}>
      <button
        type='button'
        className={styles.boton}
        aria-label='Iniciar el recorrido por las obras'
        disabled={imagenes.length === 0}
        onClick={() => { setVisor(0); registrarEvento('recorrido_iniciado') }}
      >
        <svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none' className={styles.play} aria-hidden='true'>
          <circle cx='24' cy='24' r='23' stroke='white' strokeWidth='2' />
          <path fillRule='evenodd' clipRule='evenodd' d='M20.2274 17.2007C20.1296 17.1349 20.0001 17.1247 19.8918 17.1754C19.7838 17.2261 19.7156 17.3289 19.7156 17.4413V30.5595C19.7156 30.6719 19.7838 30.7748 19.8918 30.8254C19.9374 30.8469 19.9876 30.8576 20.0371 30.8576C20.1042 30.8576 20.1711 30.8383 20.2274 30.8001L29.8702 24.241C29.9528 24.1847 30.0014 24.0952 30.0014 24.0004C30.0014 23.9056 29.9528 23.8162 29.8702 23.7598L20.2274 17.2007Z' stroke='white' strokeWidth='2' />
        </svg>
      </button>
      <VisorImagenes imagenes={imagenes} indice={visor} onCerrar={() => setVisor(null)} recorrido />
    </div>
  )
}
