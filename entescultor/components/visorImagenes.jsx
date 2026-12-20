'use client'

import React, { useEffect } from 'react'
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
 *
 * Mientras está abierto, <html> lleva data-visor-abierto para que el teclado de
 * la página (por ejemplo, ↑/↓ entre obras) no actúe a la vez que el del visor.
 */
export default function VisorImagenes ({ imagenes, indice, onCerrar, recorrido = false }) {
  const abierto = indice !== null && indice !== undefined && imagenes.length > 0

  useEffect(() => {
    if (!abierto) return
    const html = document.documentElement
    html.setAttribute('data-visor-abierto', '')
    return () => html.removeAttribute('data-visor-abierto')
  }, [abierto])

  if (!abierto) return null
  return <VisorLightbox imagenes={imagenes} indice={indice} onCerrar={onCerrar} recorrido={recorrido} />
}

export const visorAbierto = () => document.documentElement.hasAttribute('data-visor-abierto')
