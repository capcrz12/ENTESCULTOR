'use client'

import React, { useEffect, useRef, useState } from 'react'
import DescripcionObra from './descripcionObra'
import GaleriaObra from './galeriaObra'
import { visorAbierto } from './visorImagenes'
import { textoPeriodo } from '@/lib/periodo'
import styles from '@/styles/obras.module.css'

const dosCifras = (n) => String(n).padStart(2, '0')

const comportamiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

// «130 × 35 × 50 cm» (alto × ancho × largo), sin las medidas que falten
const dimensiones = ({ alto, ancho, largo }) => {
  const medidas = [alto, ancho, largo].filter((m) => m !== null && m !== undefined && m !== '' && Number(m) !== 0)
  return medidas.length ? `${medidas.join(' × ')} cm` : null
}

/*
 * Obras de una serie: una obra por pantalla con el scroll nativo del documento y snap
 * vertical. Una barra fija con el nombre de la serie indica la obra actual («Obra 03 / 10»).
 * Teclado: ↑/↓ y AvPág/RePág cambian de obra, ←/→ cambian de foto, Inicio y Fin.
 */
export default function ListaObras ({ serie, obras = [] }) {
  const [activa, setActiva] = useState(0)
  const obrasRef = useRef([])
  const galeriasRef = useRef([])
  const total = obras.length

  const irA = (indice, suave = true) => {
    const destino = obrasRef.current[Math.max(0, Math.min(total - 1, indice))]
    destino?.scrollIntoView({ behavior: suave ? comportamiento() : 'auto', block: 'start' })
  }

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
      // Con el menú o el visor abiertos, la página no se mueve
      if (document.documentElement.style.overflow === 'hidden') return
      if (visorAbierto()) return

      const obra = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
      const foto = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (obra) {
        e.preventDefault()
        irA(activa + obra)
      } else if (foto) {
        e.preventDefault()
        galeriasRef.current[activa]?.mover(foto)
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
          <h1 className={styles.nombreSerie}>{serie}</h1>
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
              const medidas = dimensiones(obra)
              const periodo = textoPeriodo(obra)
              return (
                <li
                  key={obra.id ?? obra.title}
                  ref={(el) => { obrasRef.current[i] = el }}
                  data-indice={i}
                  className={styles.obra}
                >
                  <GaleriaObra
                    ref={(el) => { galeriasRef.current[i] = el }}
                    obra={obra}
                    cargar={i <= activa + 1}
                  />
                  <div className={styles.datos}>
                    <h2 className={styles.titulo}>{obra.title}{periodo && <span className={styles.periodo}>, {periodo}</span>}</h2>
                    <dl className={styles.ficha}>
                      {obra.material && (
                        <div>
                          <dt>Material</dt>
                          <dd>{obra.material}</dd>
                        </div>
                      )}
                      {medidas && (
                        <div>
                          <dt>Dimensiones</dt>
                          <dd title='alto × ancho × largo'>{medidas}</dd>
                        </div>
                      )}
                    </dl>
                    {obra.descripcion && <DescripcionObra titulo={obra.title} periodo={periodo} texto={obra.descripcion} />}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
    </div>
  )
}
