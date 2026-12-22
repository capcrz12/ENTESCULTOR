'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import VisorImagenes from './visorImagenes'
import ImagenCarga from './skeleton/imagenCarga'
import { imagenCloudinary } from '@/lib/cloudinary'
import { registrarEvento } from '@/lib/estadisticas'
import { CLAVE_ULTIMA_OBRA } from '@/lib/obra'
import styles from '@/styles/obra.module.css'

const TAMANO_FOTO = '(min-width: 1024px) 55vw, (min-width: 640px) and (orientation: landscape) 55vw, 90vw'

/*
 * Página de una obra (#42): sus fotos en grande, una debajo de otra, y la ficha (children).
 * En dos columnas, la ficha se queda quieta mientras pasan las fotos; en el móvil va tras la primera.
 * Cada foto se amplía en el visor.
 */
export default function FotosObra ({ obra, proporciones, children }) {
  const { id, title, images } = obra
  const [visor, setVisor] = useState(null)
  // Foto que no debe mostrar el anillo de foco: al cerrar el visor, el foco vuelve a ella y el
  // navegador la marcaría aunque se abriera con el ratón o el dedo (#92); con el teclado sí se ve
  const [sinAnillo, setSinAnillo] = useState(null)
  const ficha = useRef(null)
  const fotos = useRef([])
  const diapositivas = useMemo(
    () => images.map((src, i) => ({ src, alt: images.length > 1 ? `${title} (foto ${i + 1} de ${images.length})` : title })),
    [images, title]
  )

  // Para aparecer en esta obra al volver a la serie
  useEffect(() => sessionStorage.setItem(CLAVE_ULTIMA_OBRA, id), [id])

  // Una ficha más alta que la pantalla no puede quedarse quieta desde arriba: no se vería el final.
  // Se deja subir lo que sobra y entonces se queda.
  useEffect(() => {
    const { current } = ficha
    const observador = new ResizeObserver(() => current.style.setProperty('--alto-ficha', `${current.offsetHeight}px`))
    observador.observe(current)
    return () => observador.disconnect()
  }, [])

  const foto = (src, i) => {
    const proporcion = proporciones[i]
    return (
      <button
        key={`${i}-${src}`}
        ref={(el) => { fotos.current[i] = el }}
        type='button'
        className={`${styles.foto} ${proporcion ? styles.conProporcion : ''}`}
        style={proporcion ? { '--proporcion': proporcion } : undefined}
        aria-label={images.length > 1 ? `Ampliar foto ${i + 1} de ${images.length}` : 'Ampliar la foto'}
        data-hueco-imagen=''
        data-sin-anillo={sinAnillo === i ? '' : undefined}
        onBlur={() => { if (visor === null) setSinAnillo(null) }}
        // detail es 0 cuando el clic viene del teclado (Intro o espacio)
        onClick={(e) => {
          setSinAnillo(e.detail > 0 ? i : null)
          setVisor(i)
          registrarEvento('imagen_ampliada', { obraId: id })
        }}
      >
        <ImagenCarga
          {...imagenCloudinary(src, TAMANO_FOTO)}
          alt={diapositivas[i].alt}
          className={styles.imagen}
          loading={i === 0 ? 'eager' : 'lazy'}
          draggable='false'
        />
      </button>
    )
  }

  return (
    <div className={`${styles.hoja} ${images.length < 2 ? styles.una : ''}`}>
      {images.length > 0 && <div className={styles.primera}>{foto(images[0], 0)}</div>}
      <div ref={ficha} className={styles.ficha}>{children}</div>
      {images.length > 1 && <div className={styles.resto}>{images.slice(1).map((src, i) => foto(src, i + 1))}</div>}
      <VisorImagenes
        imagenes={diapositivas}
        indice={visor}
        onCerrar={(ultima) => {
          // si se ha pasado de foto en el visor, la página queda en la última vista
          if (ultima !== visor) fotos.current[ultima]?.scrollIntoView({ block: 'center' })
          setVisor(null)
        }}
      />
    </div>
  )
}
