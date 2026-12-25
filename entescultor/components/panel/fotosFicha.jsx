import React, { useState } from 'react'
import styles from '@/styles/panel.module.css'
import { miniaturaCloudinary, urlCloudinary } from '@/lib/cloudinary'
import { mayuscula } from '@/lib/entidades'
import { FORMATOS, esFotoValida } from '@/lib/prepararFoto'

const NO_VALIDAS = 'Solo se pueden añadir fotos JPG, PNG, WebP o HEIC.'

// Fotos de una ficha (#37): la elegida en grande y, debajo, todas para ordenarlas. La primera es
// la portada o, en el autor, el retrato. Las nuevas se ven al momento, pero no se suben hasta guardar.
// - fotos: [{ url, archivo }] y cambiar(fotos)
// - subida: la que se está subiendo, { url, parte }, para enseñar cuánto lleva
// - unica: solo cabe una (artículos e hitos)
// - primera: qué es la primera. El retrato no se puede quitar, solo cambiar por otro
// - nota: una explicación debajo de las fotos
export default function FotosFicha ({ fotos, subida, cambiar, unica = false, primera = 'portada', nota }) {
  const [elegida, setElegida] = useState(0)
  const [arrastrada, setArrastrada] = useState(null)
  const [encima, setEncima] = useState(null)
  const [aviso, setAviso] = useState('')

  // Las que el navegador no sabe enseñar (HEIC fuera de Safari): se verán cuando estén subidas
  const [sinVista, setSinVista] = useState([])

  const actual = Math.min(elegida, fotos.length - 1)
  const foto = fotos[actual]
  const esRetrato = primera === 'retrato' && actual === 0

  const anadir = (archivos) => {
    const imagenes = [...archivos].filter(esFotoValida)
    setAviso(imagenes.length < archivos.length ? NO_VALIDAS : '')
    if (!imagenes.length) return
    const nuevas = imagenes.map((archivo) => ({ url: URL.createObjectURL(archivo), archivo }))
    if (!unica) setElegida(fotos.length)
    cambiar(unica ? nuevas.slice(0, 1) : [...fotos, ...nuevas])
  }

  const sustituir = ([archivo]) => {
    if (!archivo) return
    const vale = esFotoValida(archivo)
    setAviso(vale ? '' : NO_VALIDAS)
    if (vale) cambiar(fotos.map((otra, i) => i === actual ? { url: URL.createObjectURL(archivo), archivo } : otra))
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

  const verFoto = (url, pequena, alt) => sinVista.includes(url)
    ? <span>{pequena ? 'Sin vista previa' : 'El navegador no puede enseñar esta foto. Se verá al guardar.'}</span>
    : (
      <img
        src={pequena ? miniaturaCloudinary(url, 76) : urlCloudinary(url, 1080)}
        alt={alt}
        draggable={false}
        onError={() => url.startsWith('blob:') && setSinVista((previas) => [...previas, url])}
      />
    )
  const avance = (url) => subida?.url === url &&
    <span className={styles.avanceFoto} aria-hidden='true' style={{ transform: `scaleX(${subida.parte})` }} />

  const selector = (alElegir = anadir, varias = !unica) => (
    <input
      type='file'
      accept={FORMATOS}
      multiple={varias}
      className={styles.oculto}
      onChange={(event) => {
        alElegir(event.target.files)
        event.target.value = '' // Para poder volver a elegir la misma
      }}
    />
  )

  return (
    <div onDragOver={sobre} onDrop={soltar}>
      {foto ? (
        <>
          <div className={styles.muro}>{verFoto(foto.url, false, unica ? 'Foto' : `Foto ${actual + 1}`)}{avance(foto.url)}</div>
          <div className={styles.accionesFoto}>
            {unica ? <span /> : (
              <span>
                {actual === 0 ? mayuscula(primera) : `Foto ${actual + 1} de ${fotos.length}`}
                {actual === 0 && fotos.length > 1 && <span className={styles.conRaton}>. Arrastra las fotos para ordenarlas</span>}
              </span>
            )}
            {unica && <label className={styles.enlace}>Cambiar la foto{selector()}</label>}
            {esRetrato && <label className={styles.enlace}>Cambiar el retrato{selector(sustituir, false)}</label>}
            {actual > 1 && <button type='button' className={styles.enlace} onClick={() => mover(actual, actual - 1)}>Mover antes</button>}
            {actual > 0 && <button type='button' className={styles.enlace} onClick={() => mover(actual, 0)}>Usar como {primera}</button>}
            {!esRetrato && (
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
                  aria-label={i === 0 ? `Foto 1, ${primera}` : `Foto ${i + 1}`}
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
                  {verFoto(url, true, '')}{avance(url)}
                </button>
              ))}
              <label>Añadir fotos{selector()}</label>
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
          {selector()}
        </label>
      )}
      {nota && <p className={styles.notaFotos}>{nota}</p>}
      {aviso && <p role='alert' className={styles.errorCampo}>{aviso}</p>}
    </div>
  )
}
