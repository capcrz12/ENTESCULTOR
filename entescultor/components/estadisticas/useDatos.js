import { useEffect, useState } from 'react'

// Pide datos cada vez que cambia `clave`. Mientras llegan los nuevos, conserva los anteriores
// (`cargando` avisa para atenuarlos) y descarta las respuestas que lleguen tarde.
export const useDatos = (clave, cargar) => {
  const [estado, setEstado] = useState({ clave: null, datos: null, error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    cargar()
      .then((datos) => vigente && setEstado({ clave, datos, error: null }))
      .catch((error) => {
        console.error('Error al cargar las estadísticas:', error)
        if (vigente) setEstado({ clave, datos: null, error })
      })
    return () => { vigente = false }
  }, [clave, intento])

  return { ...estado, cargando: estado.clave !== clave, reintentar: () => setIntento((n) => n + 1) }
}
