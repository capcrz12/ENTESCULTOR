import { useEffect, useRef } from 'react'

// Para enlazar a un elemento concreto de un carrusel (#41): con /eventos#<id>, se abre en él.
// Un ancla normal no sirve, porque los demás elementos están fuera de la vista.
// Devuelve la ref que hay que poner en el Slider.
export const useElementoEnlazado = (elementos) => {
  const carrusel = useRef(null)

  useEffect(() => {
    const irAlEnlazado = () => {
      const id = window.location.hash.slice(1)
      const posicion = id ? elementos.findIndex((elemento) => elemento.id === id) : -1
      if (posicion >= 0) carrusel.current?.slickGoTo(posicion, true)
    }
    irAlEnlazado()
    window.addEventListener('hashchange', irAlEnlazado)
    return () => window.removeEventListener('hashchange', irAlEnlazado)
  }, [elementos])

  return carrusel
}
