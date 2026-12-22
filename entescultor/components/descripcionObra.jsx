'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import styles from '@/styles/descripcion.module.css'

// Cuánto hay que arrastrar el panel hacia abajo para que se cierre (px, o px/ms si es un gesto rápido)
const ARRASTRE = 90
const VELOCIDAD = 0.5

/*
 * Texto del autor sobre una obra (#82). En la ficha se ve el principio y, si no cabe entero,
 * «Leer más» lo abre en un panel: desde abajo en el móvil y a la izquierda en dos columnas, con
 * la escultura a la vista. Se cierra con Esc, con el botón, tocando fuera o arrastrándolo hacia abajo.
 */
export default function DescripcionObra ({ titulo, periodo, texto }) {
  const [cortado, setCortado] = useState(true)
  const resumen = useRef(null)
  const dialogo = useRef(null)
  const lectura = useRef(null)
  const gesto = useRef(null)
  const id = useId()

  // En pantallas bajas el principio no se enseña (mide 0) y solo queda el botón
  useEffect(() => {
    const { current } = resumen
    const observador = new ResizeObserver(() => {
      setCortado(current.clientHeight === 0 || current.scrollHeight > current.clientHeight + 1)
    })
    observador.observe(current)
    return () => observador.disconnect()
  }, [texto])

  // La página de detrás no se mueve; ListaObras mira este overflow para no atender al teclado
  const bloquear = (si) => {
    const { style } = document.documentElement
    style.overflow = si ? 'hidden' : ''
    style.scrollbarGutter = si && window.innerWidth > document.documentElement.clientWidth ? 'stable' : ''
  }
  useEffect(() => () => { if (dialogo.current?.open) bloquear(false) }, [])

  const abrir = () => {
    bloquear(true)
    dialogo.current.showModal()
    lectura.current.scrollTop = 0
    lectura.current.focus()
  }

  const mover = (y) => {
    dialogo.current.style.transition = y === null ? '' : 'none'
    dialogo.current.style.translate = y === null ? '' : `0 ${Math.max(0, y)}px`
  }
  const alSoltar = (event) => {
    if (!gesto.current) return
    const { y, t } = gesto.current
    const recorrido = event.clientY - y
    gesto.current = null
    mover(null)
    const rapido = recorrido > 20 && recorrido / (event.timeStamp - t) > VELOCIDAD
    if (event.type === 'pointerup' && (recorrido > ARRASTRE || rapido)) dialogo.current.close()
  }

  return (
    <div className={styles.descripcion}>
      {/* Sin líneas en blanco entre párrafos, que aquí gastarían el poco sitio que hay */}
      <p ref={resumen} className={styles.resumen}>{texto.replace(/\s*\n\s*/g, '\n')}</p>
      {cortado && (
        <button type='button' className={styles.leer} aria-haspopup='dialog' aria-label={`Leer más sobre ${titulo}`} onClick={abrir}>
          Leer más
        </button>
      )}

      <dialog
        ref={dialogo}
        className={styles.panel}
        aria-labelledby={id}
        onClose={() => bloquear(false)}
        onClick={(event) => event.target === dialogo.current && dialogo.current.close()}
      >
        <div className={styles.contenido}>
          <header
            className={styles.cabecera}
            onPointerDown={(event) => {
              if (event.pointerType === 'mouse' || event.target.closest('button')) return
              gesto.current = { y: event.clientY, t: event.timeStamp }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => gesto.current && mover(event.clientY - gesto.current.y)}
            onPointerUp={alSoltar}
            onPointerCancel={alSoltar}
          >
            <h2 id={id}>{titulo}{periodo && <span>, {periodo}</span>}</h2>
            <button type='button' className={styles.cerrar} onClick={() => dialogo.current.close()}>Cerrar</button>
          </header>
          <div ref={lectura} className={styles.lectura} role='region' aria-labelledby={id} tabIndex={0}>
            <p>{texto}</p>
          </div>
        </div>
      </dialog>
    </div>
  )
}
