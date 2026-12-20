import React from 'react'
import styles from '@/styles/skeleton.module.css'

/*
 * Bloque de carga. tipo: 'texto' | 'titulo' | 'imagen' | 'circulo'.
 * ancho y alto son medidas CSS (por defecto ocupa todo el ancho y una línea de alto).
 */
export function Skeleton ({ tipo = 'texto', ancho, alto, className = '' }) {
  const estilo = {}
  if (ancho) estilo['--ancho'] = ancho
  if (alto) estilo['--alto'] = alto
  return <span aria-hidden='true' className={`${styles.skeleton} ${styles[tipo]} ${className}`} style={estilo} />
}

// Varias líneas de texto; la última, más corta
export function Parrafo ({ lineas = 3, className = '' }) {
  return (
    <span className={`${styles.parrafo} ${className}`} aria-hidden='true'>
      {Array.from({ length: lineas }, (_, i) => (
        <Skeleton key={i} ancho={i === lineas - 1 && lineas > 1 ? '62%' : '100%'} />
      ))}
    </span>
  )
}

/*
 * Contenedor de una pantalla de carga: lo anuncia a los lectores de pantalla
 * («Cargando…») con aria-busy, y oculta los bloques decorativos.
 */
export function Cargando ({ children, className, etiqueta = 'Cargando', as: Etiqueta = 'div' }) {
  return (
    <Etiqueta className={className} role='status' aria-busy='true' aria-live='polite'>
      <span className='solo-lectores'>{etiqueta}…</span>
      {children}
    </Etiqueta>
  )
}
