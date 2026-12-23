'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import styles from '@/styles/panel.module.css'

const Contexto = createContext(() => {})

// Devuelve la función que muestra un aviso: avisar('Cambios guardados', '/series/eris').
// Con un segundo argumento, lleva al lado un enlace para verlo en la web pública; con un tercero, un
// botón «Deshacer» que lo ejecuta.
export const useAviso = () => useContext(Contexto)

export function AvisoPanel ({ children }) {
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(() => setAviso(null), aviso.deshacer ? 10000 : 6000)
    return () => clearTimeout(espera)
  }, [aviso])

  const [avisar] = useState(() => (texto, web, deshacer) => setAviso({ texto, web, deshacer }))

  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div className={styles.aviso} role='status'>
        {aviso && <span>{aviso.texto}</span>}
        {aviso?.web && <a href={aviso.web} target='_blank' rel='noreferrer'>Ver en la web</a>}
        {aviso?.deshacer && (
          <button
            type='button'
            onClick={() => {
              setAviso(null)
              aviso.deshacer()
            }}
          >
            Deshacer
          </button>
        )}
      </div>
    </Contexto.Provider>
  )
}
