'use client'

import React, { createContext, useContext, useState } from 'react'
import styles from '@/styles/gestion.module.css'

const Contexto = createContext(() => {})

// Devuelve la función que muestra un aviso («Añadido con éxito», «Error: …») y con '' lo quita
export const useAviso = () => useContext(Contexto)

export function AvisoPanel ({ children }) {
  const [aviso, setAviso] = useState('')
  return (
    <Contexto.Provider value={setAviso}>
      {children}
      <div className={`${styles.aviso} ${aviso.startsWith('Error') ? styles.avisoError : ''}`} role='status'>{aviso}</div>
    </Contexto.Provider>
  )
}
