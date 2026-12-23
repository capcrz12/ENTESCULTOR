import React, { useRef, useState } from 'react'
import panel from '@/styles/panel.module.css'
import styles from '@/styles/portadaPanel.module.css'
import Dialogo from './dialogo'
import VistaPortada from './vistaPortada'
import { miniaturaCloudinary, urlCloudinary } from '@/lib/cloudinary'
import { LADO_NITIDO, ajustar, cambiarLado, encuadreInicial, limites, redondear } from '@/lib/encuadre'
import { mayuscula } from '@/lib/entidades'
import { getMedidas } from '@/services/proporciones'

const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
const PASO = 0.02

// Ventana para elegir qué se ve de una obra en la portada (#134): la foto y un cuadrado sobre ella, con la
// vista previa al lado. El ordenador y el móvil pueden enseñar trozos distintos; mientras no se toque el
// del móvil, es el mismo.
// - guardar({ foto, recorte, movil? }) o guardar(null) para quitarla; si falla, lanza el error
export default function EncuadrePortada ({ obra, guardar, mensajeError, alCerrar }) {
  const { titulo, fotos, deSerie, portada } = obra
  const [foto, setFoto] = useState(portada?.foto ?? fotos[0])
  // { medidas, recorte, movil }: las medidas de la foto original, el recuadro del ordenador y el del móvil
  // (si tiene el suyo). null mientras se carga.
  const [encuadre, setEncuadre] = useState(null)
  const [enMovil, setEnMovil] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [fallo, setFallo] = useState('')
  const zona = useRef(null)
  const arrastre = useRef(null)
  const imagen = useRef(null)

  const src = urlCloudinary(foto, 1080)
  const { medidas, movil } = encuadre ?? {}
  // El recuadro que se está moviendo
  const recorte = (enMovil && movil) || encuadre?.recorte
  const mover = (cambio) => setEncuadre((previo) => ({
    ...previo,
    [enMovil ? 'movil' : 'recorte']: cambio((enMovil && previo.movil) || previo.recorte, previo.medidas),
  }))

  // El recorte va en px de la foto original, y la que se ve es más pequeña: se piden sus medidas
  const alCargar = async () => {
    const originales = await getMedidas(foto)
    if (!imagen.current || imagen.current.dataset.foto !== foto) return
    if (!originales) {
      setFallo('No se ha podido cargar la foto. Cierra la ventana y vuelve a intentarlo.')
      return
    }
    // Una foto girada por la cámara da sus medidas sin girar
    const { naturalWidth, naturalHeight } = imagen.current
    const girada = (naturalWidth > naturalHeight) !== (originales.ancho > originales.alto) && naturalWidth !== naturalHeight
    const medidas = girada ? { ancho: originales.alto, alto: originales.ancho } : originales
    setEncuadre(foto === portada?.foto
      ? { medidas, recorte: ajustar(portada.recorte, medidas), movil: portada.movil && ajustar(portada.movil, medidas) }
      : { medidas, recorte: encuadreInicial(medidas) })
  }

  const elegirFoto = (nueva) => {
    if (nueva === foto) return
    setEncuadre(null)
    setFallo('')
    setFoto(nueva)
  }

  const alPulsar = (event) => {
    if (event.button || ocupado) return
    event.preventDefault()
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture(event.pointerId)
    arrastre.current = {
      x: event.clientX,
      y: event.clientY,
      recorte,
      esquina: Boolean(event.target.dataset.esquina),
      // px de la foto original por cada px de la pantalla
      escala: medidas.ancho / imagen.current.clientWidth,
    }
  }

  const alMover = (event) => {
    if (!arrastre.current) return
    const { x, y, recorte: [x0, y0, lado], esquina, escala } = arrastre.current
    const dx = (event.clientX - x) * escala
    const dy = (event.clientY - y) * escala
    // Desde la esquina, la de arriba a la izquierda se queda donde estaba
    mover((_, m) => ajustar(esquina ? [x0, y0, Math.min(lado + (dx + dy) / 2, m.ancho - x0, m.alto - y0)] : [x0 + dx, y0 + dy, lado], m))
  }

  const soltar = () => { arrastre.current = null }

  const conTeclado = (event) => {
    const flecha = FLECHAS[event.key]
    const paso = medidas.ancho * PASO
    if (flecha) mover(([x, y, lado], m) => ajustar([x + flecha[0] * paso, y + flecha[1] * paso, lado], m))
    else if (event.key === '+' || event.key === '-') mover((r, m) => cambiarLado(r, r[2] + (event.key === '+' ? paso : -paso), m))
    else return
    event.preventDefault()
  }

  const igualar = () => {
    setEncuadre((previo) => ({ ...previo, movil: undefined }))
    zona.current.focus()
  }

  // El del móvil solo se guarda si es distinto
  const elegido = () => {
    const [ordenador, propio] = [encuadre.recorte, movil].map((r) => r && redondear(r))
    return { foto, recorte: ordenador, ...(propio && String(propio) !== String(ordenador) && { movil: propio }) }
  }

  const enviar = async (nueva) => {
    setFallo('')
    setOcupado(true)
    try {
      await guardar(nueva)
    } catch (error) {
      console.error(error)
      setOcupado(false)
      setFallo(`No se ha podido guardar. ${mensajeError(error)}`.trim())
    }
  }

  const { menor, mayor } = medidas ? limites(medidas) : { menor: 0, mayor: 1 }

  return (
    <Dialogo titulo={`${mayuscula(titulo)} en la portada`} clase={styles.ventana} alCerrar={() => !ocupado && alCerrar()}>
      <div className={styles.cuerpo}>
        <div>
          <div className={styles.donde} role='group' aria-label='Dónde se verá'>
            {[['Ordenador', false], ['Móvil', true]].map(([texto, valor]) => (
              <button key={texto} type='button' aria-pressed={enMovil === valor} onClick={() => setEnMovil(valor)}>{texto}</button>
            ))}
          </div>
          <p>Mueve el recuadro a la zona que quieres enseñar.</p>
          <div className={styles.lienzo}>
            <img key={foto} ref={imagen} data-foto={foto} src={src} alt='Foto entera de la obra' onLoad={alCargar} onError={() => setFallo('No se ha podido cargar la foto.')} />
            {encuadre && (
              <div
                ref={zona}
                className={styles.zona}
                tabIndex={0}
                role='group'
                aria-label='Zona elegida. Muévela con las flechas y cambia su tamaño con más y menos.'
                style={{
                  left: `${recorte[0] / medidas.ancho * 100}%`,
                  top: `${recorte[1] / medidas.alto * 100}%`,
                  width: `${recorte[2] / medidas.ancho * 100}%`,
                  height: `${recorte[2] / medidas.alto * 100}%`,
                }}
                onPointerDown={alPulsar}
                onPointerMove={alMover}
                onPointerUp={soltar}
                onPointerCancel={soltar}
                onKeyDown={conTeclado}
              >
                <span data-esquina />
              </div>
            )}
          </div>
          <label className={styles.tamano}>
            Tamaño
            <input
              type='range'
              min={menor}
              max={mayor}
              step='any'
              value={recorte?.[2] ?? mayor}
              disabled={!encuadre || menor === mayor}
              onChange={(event) => {
                const lado = Number(event.target.value)
                mover((r, m) => cambiarLado(r, lado, m))
              }}
            />
          </label>
          <div className={styles.igual}>
            {encuadre && (enMovil && movil
              ? <button type='button' className={panel.enlace} disabled={ocupado} onClick={igualar}>Poner igual que en el ordenador</button>
              : enMovil ? 'Está igual que en el ordenador. Si lo mueves aquí, solo cambia en el móvil.'
                : movil ? 'El móvil tiene su propia posición.' : 'En el móvil se verá igual.')}
          </div>
          {fotos.length > 1 && (
            <div className={`${panel.tira} ${styles.tira}`}>
              {fotos.map((url, i) => (
                <button
                  key={url}
                  type='button'
                  aria-pressed={url === foto}
                  aria-label={url === deSerie ? 'Usar la portada de la serie' : `Usar la foto ${i + 1}`}
                  disabled={ocupado}
                  onClick={() => elegirFoto(url)}
                >
                  <img src={miniaturaCloudinary(url, 76)} alt='' />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3>Así se verá</h3>
          <div className={styles.vistas}>
            {encuadre
              ? [false, true].map((esMovil) => (
                <VistaPortada
                  key={esMovil}
                  movil={esMovil}
                  activa={esMovil === enMovil}
                  alPulsar={() => setEnMovil(esMovil)}
                  titulo={titulo}
                  src={src}
                  medidas={medidas}
                  recorte={(esMovil && movil) || encuadre.recorte}
                />
              ))
              : <><div className={`${styles.vista} ${styles.escritorio}`} /><div className={`${styles.vista} ${styles.movil}`} /></>}
          </div>
          <p role='status' className={styles.nota}>
            {recorte && Math.floor(recorte[2]) < LADO_NITIDO && 'El recuadro es pequeño: en pantallas grandes la foto se verá borrosa.'}
          </p>
        </div>
      </div>

      {fallo && <p role='alert' className={styles.fallo}>{fallo}</p>}
      <div className={styles.acciones}>
        {portada && <button type='button' className={`${panel.enlace} ${panel.peligro}`} disabled={ocupado} onClick={() => enviar(null)}>Quitar</button>}
        <button type='button' className={panel.botonClaro} disabled={ocupado} onClick={alCerrar}>Cancelar</button>
        <button type='button' className={panel.boton} disabled={ocupado || !encuadre} onClick={() => enviar(elegido())}>
          {ocupado ? 'Guardando…' : portada ? 'Guardar' : 'Añadir a la portada'}
        </button>
      </div>
    </Dialogo>
  )
}
