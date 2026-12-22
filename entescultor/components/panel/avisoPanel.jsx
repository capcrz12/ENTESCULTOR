'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import styles from '@/styles/panel.module.css'

const Contexto = createContext(() => {})

// Devuelve la función que muestra un aviso: avisar('Cambios guardados', '/series/eris').
// Con un segundo argumento, lleva al lado un enlace para verlo en la web pública.
export const useAviso = () => useContext(Contexto)

export function AvisoPanel ({ children }) {
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(() => setAviso(null), 6000)
    return () => clearTimeout(espera)
  }, [aviso])

  const [avisar] = useState(() => (texto, web) => setAviso({ texto, web }))

  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div className={styles.aviso} role='status'>
        {aviso && <span>{aviso.texto}</span>}
        {aviso?.web && <a href={aviso.web} target='_blank' rel='noreferrer'>Ver en la web</a>}
      </div>
    </Contexto.Provider>
  )
}
