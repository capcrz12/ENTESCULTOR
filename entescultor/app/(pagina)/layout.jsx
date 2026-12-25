import React from 'react'
import '@/styles/globals.css'
import { Navigation } from '@/components/navigation'
import { Pie } from '@/components/pie'
import FundidoPagina from '@/components/fundidoPagina'
import SeguimientoVisitas from '@/components/seguimientoVisitas'
import Image from 'next/image'
import { fuentes } from '@/lib/fuentes'
import { NOMBRE, OFICIO, SITIO } from '@/lib/metadatos'
// Dibujo de fondo, servido desde el propio frontend (#48): Next conoce su tamaño y lo da en WebP
import fondo from '@/public/fondos/fondo.jpg'

// viewport-fit=cover hace que env(safe-area-inset-*) funcione con el notch y la barra de gestos
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Cada página pone los suyos con metadatos() (lib/metadatos.js); esto es lo común (#49)
export const metadata = {
  metadataBase: new URL(SITIO),
  title: { default: `${NOMBRE}, ${OFICIO}`, template: `%s · ${NOMBRE}` },
}

export default function RootLayout ({ children }) {
  return (
    // El nombre de la transición hace falta para el fundido entre páginas (components/fundidoPagina.jsx)
    <html lang='es' className={fuentes} style={{ viewTransitionName: 'root' }}>
      <body>
        <SeguimientoVisitas />
        <FundidoPagina />
        <a href='#contenido' className='saltar'>Saltar al contenido</a>
        <Navigation />
        <main id='contenido' className='contenido' tabIndex={-1}>{children}</main>
        <Image className='imagen_fondo' src={fondo} alt='' sizes='78vmin' loading='eager' />
        <footer>
          <Pie />
        </footer>
      </body>
    </html>
  )
}
