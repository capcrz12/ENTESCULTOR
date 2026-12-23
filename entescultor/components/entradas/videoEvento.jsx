'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import styles from '@/styles/video.module.css'
import { leerVideoYoutube, miniaturaVideo, urlReproductor } from '@/lib/youtube'

// Vídeo de un evento (#119). YouTube pone cookies y se conecta con sus anuncios en cuanto carga,
// así que hasta que alguien pulsa el play solo se ve su miniatura, que pide nuestro servidor
// (next/image) para que YouTube no reciba la IP de quien visita la página.
export default function VideoEvento ({ url, titulo }) {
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
      ? <a href={url.trim()} target='_blank' rel='noreferrer' className={styles.enlace}>Ver el vídeo</a>
      : null
  }

  return (
    <div>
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
            <Image src={miniaturaVideo(url)} alt='' width={480} height={360} sizes='480px' />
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
