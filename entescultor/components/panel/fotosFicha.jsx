import React, { useState } from 'react'
import styles from '@/styles/panel.module.css'
import { miniaturaCloudinary, urlCloudinary } from '@/lib/cloudinary'

// Fotos de una ficha (#37): la elegida en grande y, debajo, todas para ordenarlas. La primera es
// la portada. Las nuevas se ven al momento, pero no se suben hasta guardar.
// - fotos: [{ url, archivo }] y cambiar(fotos)
// - unica: solo cabe una (artículos y autor)
export default function FotosFicha ({ fotos, cambiar, unica = false, puedeQuitar = true }) {
  const [elegida, setElegida] = useState(0)
  const [arrastrada, setArrastrada] = useState(null)
  const [encima, setEncima] = useState(null)
  const [aviso, setAviso] = useState('')

  const actual = Math.min(elegida, fotos.length - 1)
  const foto = fotos[actual]

  const anadir = (archivos) => {
    const imagenes = [...archivos].filter(({ type }) => type.startsWith('image/'))
    setAviso(imagenes.length < archivos.length ? 'Solo se pueden añadir imágenes.' : '')
    if (!imagenes.length) return
    const nuevas = imagenes.map((archivo) => ({ url: URL.createObjectURL(archivo), archivo }))
    if (!unica) setElegida(fotos.length)
    cambiar(unica ? nuevas.slice(0, 1) : [...fotos, ...nuevas])
  }

  const mover = (desde, hasta) => {
    const orden = [...fotos]
    orden.splice(hasta, 0, ...orden.splice(desde, 1))
    setElegida(hasta)
    cambiar(orden)
  }

  const soltar = (event) => {
    event.preventDefault()
    const destino = event.target.closest('[data-puesto]')
    if (arrastrada === null) anadir(event.dataTransfer.files)
    else if (destino && Number(destino.dataset.puesto) !== arrastrada) mover(arrastrada, Number(destino.dataset.puesto))
    setArrastrada(null)
    setEncima(null)
  }

  const sobre = (event) => {
    event.preventDefault()
    const destino = event.target.closest('[data-puesto]')
    setEncima(arrastrada !== null && destino ? Number(destino.dataset.puesto) : null)
  }

  const selector = (
    <input
      type='file'
      accept='image/*'
      multiple={!unica}
      className={styles.oculto}
      onChange={(event) => {
        anadir(event.target.files)
        event.target.value = '' // Para poder volver a elegir la misma
      }}
    />
  )

  return (
    <div onDragOver={sobre} onDrop={soltar}>
      {foto ? (
        <>
          <div className={styles.muro}><img src={urlCloudinary(foto.url, 1080)} alt={unica ? 'Foto' : `Foto ${actual + 1}`} /></div>
          <div className={styles.accionesFoto}>
            {unica ? <span /> : (
              <span>
                {actual === 0 ? 'Portada' : `Foto ${actual + 1} de ${fotos.length}`}
                {actual === 0 && fotos.length > 1 && <span className={styles.conRaton}>. Arrastra las fotos para ordenarlas</span>}
              </span>
            )}
            {unica && <label className={styles.enlace}>Cambiar la foto{selector}</label>}
            {actual > 1 && <button type='button' className={styles.enlace} onClick={() => mover(actual, actual - 1)}>Mover antes</button>}
            {actual > 0 && <button type='button' className={styles.enlace} onClick={() => mover(actual, 0)}>Usar como portada</button>}
            {puedeQuitar && (
              <button
                type='button'
                className={`${styles.enlace} ${styles.peligro}`}
                onClick={() => {
                  setElegida(Math.max(0, actual - 1))
                  cambiar(fotos.filter((_, i) => i !== actual))
                }}
              >
                Quitar
              </button>
            )}
          </div>
          {!unica && (
            <div className={styles.tira}>
              {fotos.map(({ url }, i) => (
                <button
                  key={url}
                  type='button'
                  draggable
                  data-puesto={i}
                  className={encima === i ? styles.encima : undefined}
                  aria-pressed={i === actual}
                  aria-label={i === 0 ? 'Foto 1, portada' : `Foto ${i + 1}`}
                  onClick={() => setElegida(i)}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move'
                    setArrastrada(i)
                  }}
                  onDragEnd={() => {
                    setArrastrada(null)
                    setEncima(null)
                  }}
                >
                  <img src={miniaturaCloudinary(url, 76)} alt='' draggable={false} />
                </button>
              ))}
              <label>Añadir fotos{selector}</label>
            </div>
          )}
        </>
      ) : (
        <label className={`${styles.muro} ${styles.soltar}`}>
          <span>
            <b>{unica ? 'Añade la foto' : 'Añade las fotos'}</b>
            <span className={styles.conRaton}>Arrástra{unica ? 'la' : 'las'} aquí o pulsa para elegir{unica ? 'la' : 'las'}</span>
            <span className={styles.sinRaton}>Pulsa para elegir{unica ? 'la' : 'las'}</span>
          </span>
          {selector}
        </label>
      )}
      {aviso && <p role='alert' className={styles.errorCampo}>{aviso}</p>}
    </div>
  )
}
