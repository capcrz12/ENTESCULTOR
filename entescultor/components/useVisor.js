import { useRef, useState } from 'react'

/*
 * Fotos de una página que se amplían en el visor.
 * - boton(i): lo que lleva el botón de cada foto.
 * - visor y cerrar: el índice y el onCerrar de VisorImagenes.
 * El foco vuelve a la foto al cerrar y el navegador marcaría su anillo aunque se abriera con el
 * ratón o el dedo (#92): data-sin-anillo lo evita; con el teclado sí se ve.
 */
export const useVisor = (alAbrir) => {
  const [visor, setVisor] = useState(null)
  const [sinAnillo, setSinAnillo] = useState(null)
  const fotos = useRef([])

  const boton = (i) => ({
    ref: (el) => { fotos.current[i] = el },
    type: 'button',
    'data-sin-anillo': sinAnillo === i ? '' : undefined,
    onBlur: () => { if (visor === null) setSinAnillo(null) },
    // detail es 0 cuando el clic viene del teclado (Intro o espacio)
    onClick: (e) => {
      setSinAnillo(e.detail > 0 ? i : null)
      setVisor(i)
      alAbrir?.()
    },
  })

  const cerrar = (ultima) => {
    // si se ha pasado de foto en el visor, la página queda en la última vista
    if (ultima !== visor) fotos.current[ultima]?.scrollIntoView({ block: 'center' })
    setVisor(null)
  }

  return { visor, boton, cerrar }
}
