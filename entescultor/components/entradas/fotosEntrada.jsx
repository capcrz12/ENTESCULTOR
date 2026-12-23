'use client'

import React from 'react'
import ImagenCarga from '@/components/skeleton/imagenCarga'
import { useVisor } from '@/components/useVisor'
import VisorImagenes from '@/components/visorImagenes'
import { imagenCloudinary } from '@/lib/cloudinary'
import styles from '@/styles/entradas.module.css'

/*
 * Fotos de una entrada, una debajo de otra, que se amplían en el visor. `antes` son las que van
 * delante del texto (children). Con sus medidas se reserva el hueco (#89) y las pequeñas, como
 * muchas de prensa, no se agrandan: se verían borrosas.
 */
export default function FotosEntrada ({ imagenes, antes = 0, children }) {
  const { visor, boton, cerrar } = useVisor()

  const foto = ({ src, alt, ancho, alto }, i) => (
    <button
      key={`${i}-${src}`}
      {...boton(i)}
      className={`${styles.ampliar} ${ancho ? styles.conMedidas : ''}`}
      style={ancho ? { '--ancho': `${ancho}px`, '--proporcion': ancho / alto } : undefined}
      aria-label={imagenes.length > 1 ? `Ampliar foto ${i + 1} de ${imagenes.length}` : 'Ampliar la foto'}
      data-hueco-imagen=''
    >
      <ImagenCarga {...imagenCloudinary(src, '(min-width: 1024px) 50vw, 90vw')} alt={alt} loading={i < antes ? 'eager' : 'lazy'} draggable='false' />
    </button>
  )
  const fotos = imagenes.map(foto)

  return (
    <>
      {fotos.slice(0, antes)}
      {children}
      {fotos.slice(antes)}
      <VisorImagenes imagenes={imagenes} indice={visor} onCerrar={cerrar} />
    </>
  )
}
