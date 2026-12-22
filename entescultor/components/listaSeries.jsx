'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ImagenCarga from './skeleton/imagenCarga'
import styles from '@/styles/series.module.css'
import { imagenCloudinary } from '@/lib/cloudinary'
import { CLAVE_ULTIMA_OBRA } from '@/lib/obra'

// Nombre de la última serie abierta, para volver a ella al regresar
const CLAVE_ULTIMA_SERIE = 'ultimaSerie'

const dosCifras = (n) => String(n).padStart(2, '0')

// Movimiento suave salvo que el usuario haya pedido reducir el movimiento
const comportamiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

export default function ListaSeries ({ series = [] }) {
  const [activa, setActiva] = useState(0)
  const [visibles, setVisibles] = useState(() => new Set([0]))
  const [animar, setAnimar] = useState(false)
  const seccionesRef = useRef([])
  const total = series.length

  const irA = (indice, suave = true) => {
    const destino = seccionesRef.current[Math.max(0, Math.min(total - 1, indice))]
    destino?.scrollIntoView({ behavior: suave ? comportamiento() : 'auto', block: 'start' })
  }

  // Al volver de una serie, se coloca en esa serie (no en unos píxeles guardados)
  useEffect(() => {
    const ultima = sessionStorage.getItem(CLAVE_ULTIMA_SERIE)
    sessionStorage.removeItem(CLAVE_ULTIMA_SERIE)
    // Desde aquí, una serie se abre por el principio y no por la última obra vista
    sessionStorage.removeItem(CLAVE_ULTIMA_OBRA)
    const indice = series.findIndex((serie) => serie.name === ultima)
    if (indice >= 0) {
      setVisibles((v) => new Set(v).add(indice))
      // tras el scroll a la parte de arriba que hace Next al cambiar de página
      requestAnimationFrame(() => seccionesRef.current[indice]?.scrollIntoView({ block: 'start' }))
    }
  }, [series])

  // Serie en pantalla (para el indicador), aparición suave de cada serie al entrar y cuánto
  // se ve de cada una (--visible, de 0 a 1): el CSS oculta la serie vecina que asoma por
  // detrás del header o del pie, como en las obras (#92)
  useEffect(() => {
    setAnimar(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)

    const umbrales = Array.from({ length: 21 }, (_, i) => i / 20)
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        const ratio = entrada.intersectionRatio
        entrada.target.style.setProperty('--visible', ratio.toFixed(2))
        if (!entrada.isIntersecting || ratio < 0.15) return
        const indice = Number(entrada.target.dataset.indice)
        setVisibles((v) => (v.has(indice) ? v : new Set(v).add(indice)))
        if (ratio >= 0.6) setActiva(indice)
      })
    }, { threshold: umbrales })

    seccionesRef.current.forEach((seccion) => seccion && observador.observe(seccion))
    return () => observador.disconnect()
  }, [series])

  // Teclado: ↑/↓ y AvPág/RePág pasan de serie; Inicio y Fin saltan al principio y al final
  useEffect(() => {
    const alPulsar = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      // Con el menú abierto la página está bloqueada
      if (document.documentElement.style.overflow === 'hidden') return

      const siguiente = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
      if (siguiente) {
        e.preventDefault()
        irA(activa + siguiente)
      } else if (e.key === 'Home') {
        e.preventDefault()
        window.scrollTo({ top: 0 })
      } else if (e.key === 'End') {
        e.preventDefault()
        irA(total - 1, false)
      }
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  })

  if (total === 0) {
    return <p className={styles.vacio}>Todavía no hay series publicadas.</p>
  }

  return (
    <div className={`${styles.recorrido} ${animar ? styles.animar : ''}`}>
      <ol className={styles.lista}>
        {series.map((serie, i) => (
          <li
            key={serie.id ?? serie.name}
            ref={(el) => { seccionesRef.current[i] = el }}
            data-indice={i}
            className={`${styles.contenedor} ${visibles.has(i) ? styles.visible : ''}`}
          >
            <Link
              href={`/series/${serie.name}`}
              onClick={() => sessionStorage.setItem(CLAVE_ULTIMA_SERIE, serie.name)}
              className={styles.serie}
            >
              <ImagenCarga
                {...imagenCloudinary(serie.image, '(min-width: 1024px) 60vw, 90vw')}
                alt=''
                className={styles.image}
                loading={i === 0 ? 'eager' : 'lazy'}
              />
              <span className={styles.rotulo}>
                <span className={styles.contador}>
                  Serie · {dosCifras(i + 1)} / {dosCifras(total)}
                </span>
                <h2 className={styles.texto}>{serie.name}</h2>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {/* Indicador de posición: puntos en escritorio, barra fina en el móvil */}
      <nav className={styles.indicador} aria-label='Ir a una serie'>
        {series.map((serie, i) => (
          <button
            key={serie.id ?? serie.name}
            type='button'
            className={styles.punto}
            aria-label={`${serie.name} (${i + 1} de ${total})`}
            aria-current={i === activa ? 'true' : undefined}
            onClick={() => irA(i)}
          >
            {/* El nombre aparece junto al punto al pasar el ratón o al llegar con el teclado */}
            <span className={styles.nombrePunto} aria-hidden='true'>{serie.name}</span>
          </button>
        ))}
      </nav>
      <div className={styles.progreso} style={{ '--progreso': (activa + 1) / total }} aria-hidden='true' />
    </div>
  )
}
