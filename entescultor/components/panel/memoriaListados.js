import { useEffect, useState } from 'react'

// Al volver de una ficha, la lista sigue como estaba: con sus filtros y a la misma altura.
// Si se entra desde el menú, empieza de cero.
const memoria = {}

export const olvidarListados = () => Object.keys(memoria).forEach((clave) => delete memoria[clave])

export const useMemoria = (clave, inicial) => {
  const [filtros, setFiltros] = useState(() => memoria[clave]?.filtros ?? inicial)

  useEffect(() => {
    const altura = memoria[clave]?.altura
    // Después de que Next suba la página al cambiar de ruta
    const espera = altura ? requestAnimationFrame(() => window.scrollTo(0, altura)) : 0

    const recordar = (event) => {
      if (event.target.closest('main a')) memoria[clave] = { ...memoria[clave], altura: window.scrollY }
    }
    window.addEventListener('click', recordar, true)
    return () => {
      cancelAnimationFrame(espera)
      window.removeEventListener('click', recordar, true)
    }
  }, [clave])

  const cambiar = (cambios) => {
    const nuevos = { ...filtros, ...cambios }
    memoria[clave] = { filtros: nuevos }
    setFiltros(nuevos)
  }

  return [filtros, cambiar]
}
