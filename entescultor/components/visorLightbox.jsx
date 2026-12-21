'use client'

import React, { useMemo, useRef } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import Fullscreen from 'yet-another-react-lightbox/plugins/fullscreen'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import Slideshow from 'yet-another-react-lightbox/plugins/slideshow'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/counter.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'
import { miniaturaCloudinary, urlCloudinary } from '@/lib/cloudinary'

const ETIQUETAS = {
  Previous: 'Anterior',
  Next: 'Siguiente',
  Close: 'Cerrar',
  Lightbox: 'Visor de imágenes',
  Carousel: 'carrusel',
  Slide: 'imagen',
  'Photo gallery': 'Galería de imágenes',
  '{index} of {total}': '{index} de {total}',
  'Zoom in': 'Acercar',
  'Zoom out': 'Alejar',
  'Enter Fullscreen': 'Pantalla completa',
  'Exit Fullscreen': 'Salir de pantalla completa',
  Thumbnails: 'Miniaturas',
  'Show thumbnails': 'Mostrar miniaturas',
  'Hide thumbnails': 'Ocultar miniaturas',
  Play: 'Reproducir',
  Pause: 'Pausar',
}

// Lado de las miniaturas, en px
const MINIATURA = 64

// Fondo casi negro y opaco, para que nada distraiga de la obra
const ESTILOS = {
  root: {
    '--yarl__color_backdrop': '#0c0c0c',
    '--yarl__thumbnails_container_background_color': '#0c0c0c',
    // Miniatura de la foto actual con borde blanco; las demás, sin borde visible
    '--yarl__thumbnails_thumbnail_border_color': 'transparent',
    '--yarl__thumbnails_thumbnail_active_border_color': '#fff',
  },
}

export default function VisorLightbox ({ imagenes, indice, onCerrar, recorrido }) {
  const vista = useRef(indice)
  const varias = imagenes.length > 1
  // Fotos que se cargan alrededor de la actual (y miniaturas que se ven): en una obra,
  // todas (hasta 8); en el recorrido de la portada, solo las vecinas
  const precarga = recorrido ? 2 : Math.max(2, Math.min(imagenes.length - 1, 8))

  // Fotos optimizadas (#48): hasta 2560 px para poder ampliarlas y miniaturas pequeñas
  const diapositivas = useMemo(
    () => imagenes.map((imagen) => ({
      ...imagen,
      src: urlCloudinary(imagen.src, 2560),
      thumbnail: miniaturaCloudinary(imagen.src, MINIATURA),
    })),
    [imagenes]
  )

  const plugins = useMemo(() => {
    const lista = [Zoom, Fullscreen]
    if (varias) lista.push(Counter)
    if (varias && !recorrido) lista.push(Thumbnails)
    if (recorrido) lista.push(Slideshow)
    return lista
  }, [varias, recorrido])

  return (
    <Lightbox
      open
      index={indice}
      slides={diapositivas}
      plugins={plugins}
      labels={ETIQUETAS}
      styles={ESTILOS}
      close={() => onCerrar?.(vista.current)}
      on={{ view: ({ index }) => { vista.current = index } }}
      // El recorrido da la vuelta; dentro de una obra, la primera y la última son los extremos
      carousel={{ finite: !recorrido, preload: precarga, padding: '16px' }}
      controller={{ closeOnBackdropClick: true, closeOnPullDown: true }}
      // Zoom hasta la resolución real de la foto (sin ampliar por encima de sus píxeles).
      // Doble toque: ~2,5×, luego el máximo y el tercero vuelve al tamaño normal
      zoom={{ maxZoomPixelRatio: 1, scrollToZoom: true }}
      thumbnails={{ width: MINIATURA, height: MINIATURA, border: 2, borderRadius: 10, padding: 0, gap: 8, imageFit: 'cover' }}
      slideshow={{ autoplay: true, delay: 3000 }}
      render={varias ? undefined : { buttonPrev: () => null, buttonNext: () => null }}
    />
  )
}
