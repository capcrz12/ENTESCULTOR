'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { registrarTiempo, registrarVista } from '@/lib/estadisticas'

// Cuenta cada página vista de la web pública y el tiempo que se pasa en ella (#63). No pinta nada.
// El tiempo solo corre con la pestaña visible; se envía al ocultarla (puede que no vuelva)
// y al pasar a otra página.
export default function SeguimientoVisitas () {
  const ruta = usePathname()
  const anterior = useRef(null)

  useEffect(() => {
    // En desarrollo, el modo estricto de React repite el efecto: la misma página no cuenta dos veces
    if (anterior.current !== ruta) {
      registrarVista(ruta, anterior.current !== null)
      anterior.current = ruta
    }

    let desde = document.visibilityState === 'visible' ? Date.now() : null
    let enviado = false
    const enviarTramo = () => {
      if (desde === null) return
      registrarTiempo(ruta, Date.now() - desde, enviado)
      enviado = true
      desde = null
    }
    const alCambiarVisibilidad = () => {
      if (document.visibilityState === 'hidden') enviarTramo()
      else desde = Date.now()
    }
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => {
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
      enviarTramo()
    }
  }, [ruta])

  return null
}
