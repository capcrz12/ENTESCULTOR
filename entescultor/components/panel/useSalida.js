import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// Protege una ficha con cambios sin guardar: al pulsar un enlace, «Salir» o el botón Atrás no se
// sale hasta confirmarlo. Next no tiene un aviso propio para esto, así que:
// - los clics se capturan antes de que lleguen a los enlaces;
// - para Atrás se añade una entrada de más al historial (`tope`): al pulsarlo se sale de ella,
//   no de la página, y da tiempo a preguntar;
// - al cerrar o recargar la pestaña, pregunta el propio navegador.
const ponerTope = () => window.history.pushState({ tope: true }, '', window.location.href)

export const useSalida = (sucio) => {
  const router = useRouter()
  // Función que continúa la salida pendiente de confirmar, o null
  const [pendiente, setPendiente] = useState(null)
  const estado = useRef({ sucio: false, tope: false, libre: false, alVolver: null }).current
  estado.sucio = sucio

  useEffect(() => {
    if (!sucio || estado.tope) return
    ponerTope()
    estado.tope = true
  }, [sucio])

  // Cambia de página quitando antes la entrada de más, para que Atrás funcione como siempre
  const navegar = (ir) => {
    estado.libre = true
    if (!estado.tope) return ir()
    estado.tope = false
    estado.alVolver = ir
    window.history.back()
  }

  useEffect(() => {
    // Al recargar la página con cambios, la entrada de más sigue en el historial
    if (window.history.state?.tope) estado.tope = true

    const preguntar = (seguir) => setPendiente(() => seguir)

    const alPulsar = (event) => {
      if (estado.libre || event.defaultPrevented) return
      const salir = event.target.closest('[data-salir]')
      if (salir && estado.sucio) {
        event.preventDefault()
        event.stopPropagation()
        preguntar(() => {
          estado.libre = true
          salir.click()
        })
        return
      }
      const enlace = event.target.closest('a[href]')
      if (!enlace || enlace.target === '_blank' || enlace.origin !== window.location.origin) return
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!estado.sucio && !estado.tope) return
      event.preventDefault()
      event.stopPropagation()
      const seguir = () => navegar(() => router.push(enlace.pathname + enlace.search))
      if (estado.sucio) preguntar(seguir)
      else seguir()
    }

    const alRetroceder = () => {
      if (estado.alVolver) {
        const ir = estado.alVolver
        estado.alVolver = null
        ir()
      } else if (estado.tope && !estado.libre) {
        estado.tope = false
        if (!estado.sucio) {
          window.history.back()
          return
        }
        ponerTope()
        estado.tope = true
        preguntar(() => navegar(() => window.history.back()))
      }
    }

    const alCerrar = (event) => {
      if (estado.sucio && !estado.libre) event.preventDefault()
    }

    window.addEventListener('click', alPulsar, true)
    window.addEventListener('popstate', alRetroceder)
    window.addEventListener('beforeunload', alCerrar)
    return () => {
      window.removeEventListener('click', alPulsar, true)
      window.removeEventListener('popstate', alRetroceder)
      window.removeEventListener('beforeunload', alCerrar)
    }
  }, [])

  return { pendiente, quedarse: () => setPendiente(null), navegar }
}
