'use client'

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { RViewer, RViewerTrigger } from 'react-viewerjs'
import styles from '@/styles/obras.module.css'

// Visor a pantalla completa: se abre en la foto pulsada y permite pasar por todas (#43 lo sustituirá)
const opcionesVisor = {
  title: false,
  toolbar: {
    play: false,
    rotateLeft: false,
    rotateRight: false,
    flipHorizontal: false,
    flipVertical: false,
    oneToOne: false,
  },
}

const comportamiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/*
 * Fotos de una obra en una galería horizontal con scroll-snap nativo: el gesto
 * horizontal pasa de foto y el vertical lo recibe el documento (cambia de obra).
 * Debajo, puntos (móvil) o miniaturas (escritorio) y el contador «1 / 4».
 * `cargar` adelanta la descarga de las fotos (obra actual y la siguiente).
 */
const GaleriaObra = forwardRef(function GaleriaObra ({ obra, cargar }, ref) {
  const imagenes = obra.images ?? []
  const total = imagenes.length
  const [actual, setActual] = useState(0)
  const pistaRef = useRef(null)
  const fotosRef = useRef([])

  const irA = (indice, suave = true) => {
    const pista = pistaRef.current
    const foto = fotosRef.current[Math.max(0, Math.min(total - 1, indice))]
    if (!pista || !foto) return
    pista.scrollTo({
      left: foto.offsetLeft - (pista.clientWidth - foto.clientWidth) / 2,
      behavior: suave ? comportamiento() : 'auto',
    })
  }

  // Para el teclado de la página: ←/→ mueven la galería de la obra en pantalla
  useImperativeHandle(ref, () => ({ mover: (paso) => irA(actual + paso) }))

  // Foto centrada en la galería
  useEffect(() => {
    const pista = pistaRef.current
    if (!pista || total < 2) return
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) setActual(Number(entrada.target.dataset.indice))
      })
    }, { root: pista, threshold: 0.6 })
    fotosRef.current.forEach((foto) => foto && observador.observe(foto))
    return () => observador.disconnect()
  }, [total])

  return (
    <div className={styles.galeria} role='group' aria-label={`Fotos de ${obra.title}`}>
      <RViewer options={opcionesVisor} imageUrls={imagenes}>
        <div ref={pistaRef} className={`${styles.pista} ${total < 2 ? styles.unica : ''}`}>
          {imagenes.map((imagen, i) => (
            <div
              key={imagen}
              ref={(el) => { fotosRef.current[i] = el }}
              data-indice={i}
              className={styles.foto}
            >
              <RViewerTrigger index={i}>
                <button
                  type='button'
                  className={styles.abrir}
                  aria-label={`Ampliar foto ${i + 1} de ${total} de ${obra.title}`}
                >
                  <img
                    src={imagen}
                    alt={obra.title}
                    className={styles.imagen}
                    loading={cargar ? 'eager' : 'lazy'}
                    draggable='false'
                  />
                </button>
              </RViewerTrigger>
            </div>
          ))}
        </div>
      </RViewer>

      <div className={styles.controles}>
        {total > 1 && (
          <div className={styles.miniaturas}>
            {imagenes.map((imagen, i) => (
              <button
                key={imagen}
                type='button'
                className={styles.miniatura}
                aria-label={`Ver foto ${i + 1} de ${total}`}
                aria-current={i === actual ? 'true' : undefined}
                onClick={() => irA(i)}
              >
                <img src={imagen} alt='' loading='lazy' draggable='false' />
              </button>
            ))}
          </div>
        )}
        <span className={styles.cuenta} aria-hidden={total > 1 ? 'true' : undefined}>
          {total > 1 ? `${actual + 1} / ${total}` : '1 foto'}
        </span>
      </div>
    </div>
  )
})

export default GaleriaObra
