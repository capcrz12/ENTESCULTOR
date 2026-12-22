'use client'

import React from 'react'
import dynamic from 'next/dynamic'

// El visor (y su CSS) se descarga la primera vez que se abre
const VisorLightbox = dynamic(() => import('./visorLightbox'), { ssr: false })

/*
 * Visor de imágenes a pantalla completa, único para toda la web (#43).
 *
 * - imagenes: [{ src, alt }]
 * - indice: imagen con la que se abre, o null para tenerlo cerrado
 * - onCerrar(indice): al cerrar, con la última imagen vista
 * - recorrido: pase automático de todas las imágenes (portada), sin miniaturas
 */
export default function VisorImagenes ({ imagenes, indice, onCerrar, recorrido = false }) {
  const abierto = indice !== null && indice !== undefined && imagenes.length > 0

  if (!abierto) return null
  return <VisorLightbox imagenes={imagenes} indice={indice} onCerrar={onCerrar} recorrido={recorrido} />
}
