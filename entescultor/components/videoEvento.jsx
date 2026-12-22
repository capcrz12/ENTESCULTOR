'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import styles from '@/styles/eventos.module.css'
import { imagenCloudinary } from '@/lib/cloudinary'
import { leerVideoYoutube, urlReproductor } from '@/lib/youtube'

// Vídeo de un evento (#119). YouTube pone cookies y se conecta con sus anuncios en cuanto carga,
// así que hasta que alguien pulsa el play solo se ve una portada nuestra: la primera foto del
// evento o, si no tiene, un fondo liso (la miniatura de YouTube ya le mandaría la IP).
export default function VideoEvento ({ url, titulo, portada }) {
  const [reproduciendo, setReproduciendo] = useState(false)
  const reproductor = useRef(null)
  const idAviso = useId()
  const video = leerVideoYoutube(url)

  // El botón desaparece al pulsarlo: el foco pasa al reproductor
  useEffect(() => {
    if (reproduciendo) reproductor.current.focus()
  }, [reproduciendo])

  if (!video) {
    return /^https?:\/\//i.test(url.trim())
      ? <a href={url.trim()} target='_blank' rel='noreferrer' className={styles.fecha}>Ver el vídeo</a>
      : null
  }

  return (
    <div className={styles.divVideo}>
      <p id={idAviso} className={styles.avisoVideo}>
        El vídeo está en YouTube, que puede guardar datos en tu navegador cuando lo reproduces.
      </p>
      <div className={styles.video}>
        {reproduciendo ? (
          <iframe
            ref={reproductor}
            src={urlReproductor(video)}
            title={`Vídeo de ${titulo}`}
            allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
            allowFullScreen
            referrerPolicy='strict-origin-when-cross-origin'
          />
        ) : (
          <button type='button' aria-describedby={idAviso} onClick={() => setReproduciendo(true)}>
            {portada && <img alt='' {...imagenCloudinary(portada, '(min-width: 1024px) 45vw, 80vw')} />}
            <svg width='64' height='64' viewBox='0 0 48 48' fill='none' stroke='currentColor' strokeWidth='1.5' aria-hidden='true'>
              <circle cx='24' cy='24' r='23' />
              <path d='M20 17v14l10.5-7z' strokeLinejoin='round' />
            </svg>
            <span>Reproducir el vídeo<span className='solo-lectores'> de {titulo}</span></span>
          </button>
        )}
      </div>
    </div>
  )
}
