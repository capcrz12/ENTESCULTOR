'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import styles from '@/styles/mapa.module.css'

// Mapa del lugar de un evento (#53). Como los vídeos (#119): hasta que alguien lo pide, el
// navegador no se conecta a Google. Sin clave de Google; si dejara de ir, queda el enlace.
export default function MapaEvento ({ lugar, enlace }) {
  const [abierto, setAbierto] = useState(false)
  const mapa = useRef(null)
  const idAviso = useId()

  // El botón desaparece al pulsarlo: el foco pasa al mapa
  useEffect(() => {
    if (abierto) mapa.current.focus()
  }, [abierto])

  return (
    <section aria-label='Mapa'>
      <div className={styles.mapa}>
        {abierto ? (
          <iframe
            ref={mapa}
            src={`https://www.google.com/maps?q=${encodeURIComponent(lugar)}&hl=es&output=embed`}
            title={`Mapa de ${lugar}`}
            allowFullScreen
            referrerPolicy='strict-origin-when-cross-origin'
          />
        ) : (
          <div className={styles.tapa}>
            <p className={styles.lugar}>{lugar}</p>
            <button type='button' aria-describedby={idAviso} onClick={() => setAbierto(true)}>Mostrar el mapa</button>
            <p id={idAviso} className={styles.aviso}>El mapa es de Google, que puede guardar datos en tu navegador cuando lo abres.</p>
          </div>
        )}
      </div>
      <a className={styles.enlace} href={enlace} target='_blank' rel='noreferrer'>Abrir en Google Maps</a>
    </section>
  )
}
