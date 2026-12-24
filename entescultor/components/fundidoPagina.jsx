'use client'

import React, { ViewTransition } from 'react'
import { usePathname } from 'next/navigation'

/*
 * Fundido corto al pasar de una página a otra (#46); la duración está en globals.css.
 * No envuelve la página a propósito: al cambiar la ruta (key), React inicia una transición del
 * navegador y, como el contenido queda fuera, se funde la pantalla tal como se ve. Envolviéndolo se
 * animaría la página entera, y una larga con scroll se desplazaría.
 * React quita el fundido de la pantalla si nada dentro de un ViewTransition cambia, salvo que <html>
 * tenga puesto su view-transition-name: por eso está en el layout.
 * Los botones atrás y adelante del navegador no llevan fundido: React lo evita para no tocar el scroll.
 */
export default function FundidoPagina () {
  return <ViewTransition key={usePathname()} default='none' />
}
