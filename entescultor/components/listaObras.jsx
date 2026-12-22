'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ImagenCarga from './skeleton/imagenCarga'
import { imagenCloudinary } from '@/lib/cloudinary'
import { mayuscula } from '@/lib/entidades'
import { CLAVE_ULTIMA_OBRA, rutaObra } from '@/lib/obra'
import { textoPeriodo } from '@/lib/periodo'
import styles from '@/styles/obras.module.css'

const dosCifras = (n) => String(n).padStart(2, '0')

const comportamiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/*
 * Obras de una serie: una por pantalla, con el scroll nativo del documento y snap vertical.
 * De cada una solo se ve la portada, el título y el año, y todo es un enlace a su página (#42).
 * Teclado: ↑/↓ y AvPág/RePág cambian de obra; Inicio y Fin van a los extremos.
 */
export default function ListaObras ({ serie, obras = [] }) {
  const [activa, setActiva] = useState(0)
  const obrasRef = useRef([])
  const total = obras.length

  const irA = (indice, suave = true) => {
    const destino = obrasRef.current[Math.max(0, Math.min(total - 1, indice))]
    destino?.scrollIntoView({ behavior: suave ? comportamiento() : 'auto', block: 'start' })
  }

  // Al volver de una obra, se coloca en ella
  useEffect(() => {
    const ultima = sessionStorage.getItem(CLAVE_ULTIMA_OBRA)
    sessionStorage.removeItem(CLAVE_ULTIMA_OBRA)
    const indice = obras.findIndex(({ id }) => id === ultima)
    // tras el scroll a la parte de arriba que hace Next al cambiar de página
    if (indice > 0) requestAnimationFrame(() => irA(indice, false))
  }, [obras])

  // Obra en pantalla y cuánto se ve de cada una (--visible, de 0 a 1): el CSS oculta
  // el trozo de la obra vecina que asoma, por ejemplo cuando la barra del navegador
  // del móvil cambia el alto de la pantalla
  useEffect(() => {
    const umbrales = Array.from({ length: 21 }, (_, i) => i / 20)
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        entrada.target.style.setProperty('--visible', entrada.intersectionRatio.toFixed(2))
        if (entrada.intersectionRatio >= 0.6) setActiva(Number(entrada.target.dataset.indice))
      })
    }, { threshold: umbrales })
    obrasRef.current.forEach((obra) => obra && observador.observe(obra))
    return () => observador.disconnect()
  }, [obras])

  useEffect(() => {
    const alPulsar = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      // Con el menú abierto, la página no se mueve
      if (document.documentElement.style.overflow === 'hidden') return

      const paso = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
      if (paso) {
        e.preventDefault()
        irA(activa + paso)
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

  return (
    <div className={styles.recorrido}>
      <div className={styles.barra}>
        <div className={styles.cabecera}>
          <h1 className={styles.nombreSerie}>{mayuscula(serie)}</h1>
          {total > 0 && (
            <p className={styles.contador}>
              Obra <span className={styles.numero}>{dosCifras(activa + 1)}</span> / {dosCifras(total)}
            </p>
          )}
        </div>
      </div>

      {total === 0
        ? <p className={styles.vacio}>Esta serie todavía no tiene obras publicadas.</p>
        : (
          <ol className={styles.lista}>
            {obras.map((obra, i) => {
              const { images: [portada] = [], proporcion } = obra
              const periodo = textoPeriodo(obra)
              const fotos = obra.images?.length ?? 0
              return (
                <li
                  key={obra.id}
                  ref={(el) => { obrasRef.current[i] = el }}
                  data-indice={i}
                  className={styles.obra}
                >
                  <Link href={rutaObra(serie, obra)} className={styles.enlace}>
                    <span
                      className={styles.marco}
                      // hueco con brillo mientras se descarga la foto (globals.css), del tamaño de la foto
                      data-hueco-imagen=''
                      style={proporcion ? { '--proporcion': proporcion } : undefined}
                    >
                      {portada && (
                        <ImagenCarga
                          {...imagenCloudinary(portada, '(min-width: 1024px) 45vw, (min-width: 640px) and (orientation: landscape) 45vw, 90vw')}
                          alt=''
                          className={`${styles.imagen} ${proporcion ? styles.conProporcion : ''}`}
                          loading={i <= activa + 1 ? 'eager' : 'lazy'}
                          draggable='false'
                        />
                      )}
                    </span>
                    <span className={styles.rotulo}>
                      <span>
                        <span className={styles.titulo}>{mayuscula(obra.title)}</span>{periodo && `, ${periodo}`}
                      </span>
                      {fotos > 1 && <span className={styles.fotos}>{fotos} fotos</span>}
                      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.4' aria-hidden='true'>
                        <path d='M5 12h14M13 6l6 6-6 6' />
                      </svg>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        )}
    </div>
  )
}
