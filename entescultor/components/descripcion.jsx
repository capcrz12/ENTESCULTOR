'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import styles from '@/styles/descripcion.module.css'

// Cuánto hay que arrastrar el panel hacia abajo para que se cierre (px, o px/ms si es un gesto rápido)
const ARRASTRE = 90
const VELOCIDAD = 0.5

// Líneas que se ven como mucho antes de «Leer más», aunque quepan más
const LINEAS = 12

/*
 * Texto del autor sobre una serie (#125). Ocupa el alto que le dé la página: si no cabe entero, se
 * corta donde haga falta y «Leer más» lo abre en un panel, desde abajo en el móvil y a la izquierda
 * en dos columnas. Se cierra con Esc, con el botón, tocando fuera o arrastrándolo hacia abajo.
 * Lo que reciba dentro (`children`) va justo debajo del texto, junto a «Leer más».
 */
export default function Descripcion ({ titulo, texto, children }) {
  // Líneas que caben con los botones debajo, o null si el texto cabe entero
  const [lineas, setLineas] = useState(null)
  const caja = useRef(null)
  const medida = useRef(null)
  const acciones = useRef(null)
  const dialogo = useRef(null)
  const lectura = useRef(null)
  const gesto = useRef(null)
  const id = useId()

  useEffect(() => {
    const medir = () => {
      // Al salir de la página, el observador puede avisar cuando React ya ha quitado el texto
      if (!medida.current) return
      const altoLinea = parseFloat(getComputedStyle(medida.current).lineHeight)
      const caben = Math.floor((caja.current.clientHeight - acciones.current.offsetHeight) / altoLinea)
      const tiene = Math.round(medida.current.offsetHeight / altoLinea)
      setLineas(tiene <= Math.min(caben, LINEAS) ? null : Math.max(1, Math.min(caben, LINEAS)))
    }
    const observador = new ResizeObserver(medir)
    observador.observe(caja.current)
    observador.observe(medida.current) // cambia al llegar la fuente
    observador.observe(acciones.current)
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
    <div ref={caja} className={styles.descripcion}>
      {/* el texto entero, invisible, para saber cuántas líneas ocupa */}
      <p ref={medida} className={`${styles.resumen} ${styles.medida}`} aria-hidden='true'>{texto}</p>
      {/* cortado va sin líneas en blanco entre párrafos: «…» podría caer sola en una */}
      <p className={`${styles.resumen} ${lineas ? styles.cortado : ''}`} style={lineas ? { WebkitLineClamp: lineas } : undefined}>
        {lineas ? texto.replace(/\s*\n\s*/g, '\n') : texto}
      </p>
      <div ref={acciones} className={styles.acciones}>
        {lineas && (
          <button type='button' className={styles.leer} aria-haspopup='dialog' aria-label={`Leer más sobre ${titulo}`} onClick={abrir}>
            Leer más
          </button>
        )}
        {children}
      </div>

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
            <h2 id={id}>{titulo}</h2>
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
