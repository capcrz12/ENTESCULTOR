'use client'

import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import VisorImagenes from './visorImagenes'
import ImagenCarga from './skeleton/imagenCarga'
import { imagenCloudinary, miniaturaCloudinary } from '@/lib/cloudinary'
import { registrarEvento } from '@/lib/estadisticas'
import styles from '@/styles/obras.module.css'

// Ancho que ocupa cada foto: casi toda la pantalla en móvil, una columna en dos columnas (#48)
const TAMANO_FOTO = '(min-width: 1024px) 45vw, (min-width: 640px) and (orientation: landscape) 45vw, 88vw'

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
  // Foto con la que está abierto el visor a pantalla completa (null: cerrado)
  const [visor, setVisor] = useState(null)
  // Foto cuyo botón no debe mostrar el anillo de foco: al cerrar el visor, el foco vuelve
  // al botón que lo abrió y el navegador lo marcaría como si se hubiera llegado con el
  // teclado. Solo se oculta si se abrió con el ratón o el dedo (#92); con el teclado se ve.
  const [sinAnillo, setSinAnillo] = useState(null)
  const diapositivas = useMemo(
    () => imagenes.map((src, i) => ({ src, alt: total > 1 ? `${obra.title} (foto ${i + 1} de ${total})` : obra.title })),
    [imagenes, obra.title, total]
  )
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
      <div ref={pistaRef} className={`${styles.pista} ${total < 2 ? styles.unica : ''}`}>
        {imagenes.map((imagen, i) => {
          // ancho / alto de la foto, si se conoce: reserva su sitio exacto (#89)
          const proporcion = obra.proporciones?.[i]
          return (
            <div
              // con la posición: una obra puede tener la misma foto dos veces
              key={`${i}-${imagen}`}
              ref={(el) => { fotosRef.current[i] = el }}
              data-indice={i}
              className={`${styles.foto} ${proporcion ? styles.conProporcion : ''}`}
              // hueco con brillo mientras se descarga la foto (globals.css), del tamaño de la foto
              data-hueco-imagen=''
              style={proporcion ? { '--proporcion': proporcion } : undefined}
            >
              <button
                type='button'
                className={styles.abrir}
                aria-label={`Ampliar foto ${i + 1} de ${total} de ${obra.title}`}
                // detail es 0 cuando el clic viene del teclado (Intro o espacio)
                onClick={(e) => { setSinAnillo(e.detail > 0 ? i : null); setVisor(i); registrarEvento('imagen_ampliada', { obraId: obra.id }) }}
                onBlur={() => { if (visor === null) setSinAnillo(null) }}
                data-sin-anillo={sinAnillo === i ? '' : undefined}
              >
                <ImagenCarga
                  {...imagenCloudinary(imagen, TAMANO_FOTO)}
                  alt={obra.title}
                  className={styles.imagen}
                  loading={cargar ? 'eager' : 'lazy'}
                  draggable='false'
                />
              </button>
            </div>
          )
        })}
      </div>

      <VisorImagenes
        imagenes={diapositivas}
        indice={visor}
        onCerrar={(ultima) => {
          setVisor(null)
          // al cerrar, la galería queda en la última foto vista en el visor
          if (ultima !== null && ultima !== undefined) irA(ultima, false)
        }}
      />

      <div className={styles.controles}>
        {total > 1 && (
          <div className={styles.miniaturas}>
            {imagenes.map((imagen, i) => (
              <button
                key={`${i}-${imagen}`}
                type='button'
                className={styles.miniatura}
                aria-label={`Ver foto ${i + 1} de ${total}`}
                aria-current={i === actual ? 'true' : undefined}
                onClick={() => irA(i)}
              >
                <img src={miniaturaCloudinary(imagen, 40)} alt='' loading='lazy' draggable='false' />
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
