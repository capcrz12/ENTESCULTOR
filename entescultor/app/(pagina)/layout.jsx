import React from 'react'
import '@/styles/globals.css'
import { Navigation } from '@/components/navigation'
import { Pie } from '@/components/pie'
import SeguimientoVisitas from '@/components/seguimientoVisitas'
import Image from 'next/image'
// Dibujo de fondo, servido desde el propio frontend (#48): Next conoce su tamaño y lo da en WebP
import fondo from '@/public/fondos/fondo.jpg'

// viewport-fit=cover hace que env(safe-area-inset-*) funcione con el notch y la barra de gestos
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Cada página puede poner los suyos; de momento, solo las obras (#42)
export const metadata = {
  title: 'ENTESCULTOR',
  description: 'Página de esculturas de Indalecio Pérez Entrena',
}

export default function RootLayout ({ children }) {
  return (
    <html lang='es'>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&family=Geist:wght@100..900&family=Roboto:ital,wght@0,100;0,300;0,400;0,500;0,700;0,900;1,100;1,300;1,400;1,500;1,700;1,900&display=swap" rel="stylesheet" />
        <meta charSet='utf-8' />
      </head>
      <body>
        <SeguimientoVisitas />
        <Navigation />
        <div className='contenido'>{children}</div>
        <Image className='imagen_fondo' src={fondo} alt='' sizes='78vmin' />
        <footer>
          <Pie />
        </footer>
      </body>
    </html>
  )
}
