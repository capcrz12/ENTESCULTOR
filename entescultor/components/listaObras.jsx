'use client'

import React, { ViewTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Compartir from './compartir'
import Descripcion from './descripcion'
import ImagenCarga from './skeleton/imagenCarga'
import { imagenCloudinary } from '@/lib/cloudinary'
import { mayuscula } from '@/lib/entidades'
import { CLAVE_ULTIMA_OBRA, TAMANO_FOTO, rutaObra } from '@/lib/obra'
import { textoPeriodo } from '@/lib/periodo'
import styles from '@/styles/obras.module.css'

const dosCifras = (n) => String(n).padStart(2, '0')

const comportamiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/*
 * Obras de una serie: una por pantalla, con el scroll nativo del documento y snap vertical.
 * De cada una solo se ve la portada, el título y el año, y todo es un enlace a su página (#42).
 * Si la serie tiene descripción (#125), en el móvil hay una pantalla de entrada antes de la primera
 * obra; en dos columnas, el texto se queda fijo bajo el nombre de la serie.
 * Teclado: ↑/↓ y AvPág/RePág cambian de obra; Inicio y Fin van a los extremos.
 */
export default function ListaObras ({ serie, descripcion, obras = [] }) {
  const [activa, setActiva] = useState(0)
  const [enEntrada, setEnEntrada] = useState(Boolean(descripcion && obras.length))
  const obrasRef = useRef([])
  const entradaRef = useRef(null)
  const total = obras.length

  // En dos columnas la entrada no es una pantalla: no ocupa alto
  const hayPantallaEntrada = () => entradaRef.current?.offsetHeight > 0

  const irA = (indice, suave = true) => {
    if (indice < 0 && hayPantallaEntrada()) {
      window.scrollTo({ top: 0, behavior: suave ? comportamiento() : 'auto' })
      return
    }
    const destino = obrasRef.current[Math.max(0, Math.min(total - 1, indice))]
    destino?.scrollIntoView({ behavior: suave ? comportamiento() : 'auto', block: 'start' })
  }

  // Al volver de una obra, se coloca en ella. Antes de pintar: su foto viaja hasta aquí (#46) y tiene
  // que estar ya en su sitio
  useLayoutEffect(() => {
    const ultima = sessionStorage.getItem(CLAVE_ULTIMA_OBRA)
    sessionStorage.removeItem(CLAVE_ULTIMA_OBRA)
    const indice = obras.findIndex(({ id }) => id === ultima)
    if (indice < 0) return
    setActiva(indice)
    irA(indice, false)
    // y otra vez, por si Next ha subido la página al cambiar de ruta
    requestAnimationFrame(() => irA(indice, false))
  }, [obras])

  // Obra en pantalla y cuánto se ve de cada una (--visible, de 0 a 1): el CSS oculta
  // el trozo de la obra vecina que asoma, por ejemplo cuando la barra del navegador
  // del móvil cambia el alto de la pantalla
  useEffect(() => {
    const umbrales = Array.from({ length: 21 }, (_, i) => i / 20)
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        entrada.target.style.setProperty('--visible', entrada.intersectionRatio.toFixed(2))
        if (entrada.intersectionRatio < 0.6) return
        const esEntrada = entrada.target === entradaRef.current
        if (esEntrada && !hayPantallaEntrada()) return
        setEnEntrada(esEntrada)
        setActiva(esEntrada ? 0 : Number(entrada.target.dataset.indice))
      })
    }, { threshold: umbrales })
    ;[entradaRef.current, ...obrasRef.current].forEach((pantalla) => pantalla && observador.observe(pantalla))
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
        irA((enEntrada && hayPantallaEntrada() ? -1 : activa) + paso)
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
      <div className={`${styles.barra} ${enEntrada ? styles.oculta : ''}`}>
        <div className={styles.cabecera}>
          <h1 className={styles.nombreSerie}>{mayuscula(serie)}</h1>
          {total > 0 && (
            <p className={styles.contador}>
              Obra <span className={styles.numero}>{dosCifras(activa + 1)}</span> / {dosCifras(total)}
            </p>
          )}
        </div>
      </div>

      {descripcion && total > 0 && (
        <section ref={entradaRef} className={styles.entrada} aria-label={`Sobre la serie ${mayuscula(serie)}`}>
          {/* el nombre ya está en el h1 de la barra */}
          <p className={styles.nombreEntrada} aria-hidden='true'>{mayuscula(serie)}</p>
          <Descripcion titulo={mayuscula(serie)} texto={descripcion}>
            <Compartir titulo={`Serie ${mayuscula(serie)}`} />
          </Descripcion>
          <button type='button' className={styles.desliza} onClick={() => irA(0)}>
            Desliza para descubrir
            <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.4' aria-hidden='true'>
              <path d='M12 4v16M6 14l6 6 6-6' />
            </svg>
          </button>
        </section>
      )}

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
                        <ViewTransition name={`foto-${obra.id}`} share='foto-obra' default='none'>
                          <ImagenCarga
                            {...imagenCloudinary(portada, TAMANO_FOTO)}
                            alt=''
                            className={`${styles.imagen} ${proporcion ? styles.conProporcion : ''}`}
                            loading={i <= activa + 1 ? 'eager' : 'lazy'}
                            draggable='false'
                          />
                        </ViewTransition>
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
