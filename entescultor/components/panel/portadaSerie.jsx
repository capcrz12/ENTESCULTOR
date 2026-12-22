import React from 'react'
import styles from '@/styles/panel.module.css'
import { miniaturaCloudinary, urlCloudinary } from '@/lib/cloudinary'

// Portada de una serie (#39): se elige entre las fotos de sus obras
export default function PortadaSerie ({ fotos, guardada, obras, cambiar }) {
  const portada = fotos[0]?.url
  const opciones = [...new Set([guardada, ...obras.flatMap(({ images }) => images)].filter(Boolean))]

  return (
    <div>
      <div className={styles.muro}>
        {portada
          ? <img src={urlCloudinary(portada, 1080)} alt='Portada de la serie' />
          : <span>{opciones.length ? 'Elige una portada' : 'La portada será la primera foto que tengan sus obras'}</span>}
      </div>
      {opciones.length > 0 && (
        <>
          <div className={styles.accionesFoto}><span>Portada: elige una foto de sus obras</span></div>
          <div className={styles.tira}>
            {opciones.map((url, i) => (
              <button
                key={url}
                type='button'
                aria-pressed={url === portada}
                aria-label={`Usar la foto ${i + 1} como portada`}
                onClick={() => cambiar([{ url }])}
              >
                <img src={miniaturaCloudinary(url, 76)} alt='' loading='lazy' />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
