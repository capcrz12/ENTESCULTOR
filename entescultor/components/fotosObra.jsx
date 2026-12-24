'use client'

import React, { ViewTransition, useEffect, useMemo, useRef } from 'react'
import VisorImagenes from './visorImagenes'
import ImagenCarga from './skeleton/imagenCarga'
import { useVisor } from './useVisor'
import { imagenCloudinary } from '@/lib/cloudinary'
import { registrarEvento } from '@/lib/estadisticas'
import { CLAVE_ULTIMA_OBRA, TAMANO_FOTO } from '@/lib/obra'
import styles from '@/styles/obra.module.css'

/*
 * Página de una obra (#42): sus fotos en grande, una debajo de otra, y la ficha (children).
 * En dos columnas, la ficha se queda quieta mientras pasan las fotos; en el móvil va tras la primera.
 * Cada foto se amplía en el visor. La primera es la misma que se ve en la serie: al entrar y al volver con
 * «Atrás», viaja de un sitio al otro (#46; la duración está en globals.css).
 */
export default function FotosObra ({ obra, proporciones, children }) {
  const { id, title, serie, images } = obra
  const { visor, boton, cerrar } = useVisor(() => registrarEvento('imagen_ampliada', { obraId: id }))
  const ficha = useRef(null)
  const diapositivas = useMemo(
    () => images.map((src, i) => ({
      src,
      alt: `${title}, de la serie ${serie}${images.length > 1 ? ` (foto ${i + 1} de ${images.length})` : ''}`,
    })),
    [images, title, serie]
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
        {...boton(i)}
        className={`${styles.foto} ${proporcion ? styles.conProporcion : ''}`}
        style={proporcion ? { '--proporcion': proporcion } : undefined}
        aria-label={images.length > 1 ? `Ampliar foto ${i + 1} de ${images.length}` : 'Ampliar la foto'}
        data-hueco-imagen=''
      >
        <ViewTransition name={i === 0 ? `foto-${id}` : undefined} share='foto-obra' default='none'>
          <ImagenCarga
            {...imagenCloudinary(src, TAMANO_FOTO)}
            alt={diapositivas[i].alt}
            className={styles.imagen}
            loading={i === 0 ? 'eager' : 'lazy'}
            draggable='false'
          />
        </ViewTransition>
      </button>
    )
  }

  return (
    <div className={`${styles.hoja} ${images.length < 2 ? styles.una : ''}`}>
      {images.length > 0 && <div className={styles.primera}>{foto(images[0], 0)}</div>}
      <div ref={ficha} className={styles.ficha}>{children}</div>
      {images.length > 1 && <div className={styles.resto}>{images.slice(1).map((src, i) => foto(src, i + 1))}</div>}
      <VisorImagenes imagenes={diapositivas} indice={visor} onCerrar={cerrar} />
    </div>
  )
}
