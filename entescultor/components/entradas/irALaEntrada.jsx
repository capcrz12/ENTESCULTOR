'use client'

import { useEffect } from 'react'

const quitarHash = () => window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)

// Al volver de una entrada (/eventos#su-slug), Next busca su sitio cuando aún está la pantalla de
// carga, no lo encuentra y se queda arriba: aquí se va a ella cuando la lista ya está puesta.
// Luego se quita el # de la dirección; si se quedara, el «atrás» del navegador llevaría siempre
// a esa entrada (o a ese año) y no a donde se había quedado el visitante.
export default function IrALaEntrada () {
  useEffect(() => {
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
      quitarHash()
    }
    const alCambiar = () => { if (window.location.hash) quitarHash() }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  return null
}
