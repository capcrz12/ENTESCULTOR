import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Velo from '@/components/velo'
import IrALaEntrada from './irALaEntrada'
import { imagenCloudinary } from '@/lib/cloudinary'
import { ENTIDADES } from '@/lib/entidades'
import { fechaEnMadrid, mesDe } from '@/lib/fechas'
import { SECCIONES, cargarEntradas, enlaceMapa } from '@/lib/entradas'
import { resumir } from '@/lib/metadatos'
import { miniaturaVideo } from '@/lib/youtube'
import styles from '@/styles/entradas.module.css'

const TAMANOS = {
  eventos: '(min-width: 1024px) 19rem, (min-width: 640px) 15rem, 90vw',
  articulos: '(min-width: 1024px) 15rem, (min-width: 640px) 12rem, 7rem',
}

export const IconoPlay = () => (
  <svg width='22' height='22' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M7 4l14 8-14 8z' /></svg>
)

function Miniatura ({ seccion, fotos, video }) {
  const miniatura = !fotos.length && video && miniaturaVideo(video)
  if (!fotos.length && !miniatura) return null
  const cuantas = [fotos.length > 1 && `${fotos.length} fotos`, fotos.length > 0 && video && 'vídeo'].filter(Boolean).join(' y ')
  return (
    <div className={styles.foto}>
      <div className={styles.recorte}>
        {miniatura
          ? <><Image src={miniatura} alt='' width={480} height={360} sizes={TAMANOS[seccion]} className={styles.deVideo} /><span className={styles.play}><IconoPlay /></span></>
          : <img alt='' {...imagenCloudinary(fotos[0], TAMANOS[seccion])} loading='lazy' />}
      </div>
      {cuantas && <small>{cuantas}</small>}
    </div>
  )
}

function Entrada ({ seccion, entrada }) {
  const { clave, ruta, titulo, diaMes, enlaces, texto, fotos, video } = entrada
  const datos = [diaMes, enlaces[0]?.medio].filter(Boolean).join(', ')
  return (
    // El id es para volver a ella desde su página (rutaAtras, en navigation.jsx)
    <li id={clave} className={styles.entrada}>
      <div className={styles.titular}>
        {datos && <p className={styles.datos}>{datos}</p>}
        <h3><Link href={ruta}>{titulo}</Link></h3>
      </div>
      {seccion !== 'criticas' && <Miniatura seccion={seccion} fotos={fotos} video={video} />}
      {texto && <p className={styles.extracto}>{resumir(texto, 600)}</p>}
      {seccion === 'criticas' && <span className={styles.leer} aria-hidden='true'>Leer la crítica</span>}
    </li>
  )
}

// Un evento que no ha terminado (#53): el día en que empieza, en grande, y lo que hace falta para ir
function Proxima ({ entrada }) {
  const { clave, ruta, titulo, inicio, fecha, lugar, horario, fotos, video } = entrada
  return (
    <li id={clave} className={`${styles.entrada} ${styles.proxima}`}>
      <p className={styles.dia} aria-hidden='true'><b>{Number(inicio.slice(8))}</b>{mesDe(inicio)}</p>
      <div className={styles.titular}>
        <h3><Link href={ruta}>{titulo}</Link></h3>
        <p className={styles.cuando}>{fecha}{horario && <><br />{horario}</>}</p>
        {lugar && <p className={styles.cuando}>{lugar}<br /><a className={styles.mapa} href={enlaceMapa(lugar)} target='_blank' rel='noreferrer'>Ver en el mapa<span className='solo-lectores'>: {lugar}</span></a></p>}
      </div>
      <Miniatura seccion='eventos' fotos={fotos} video={video} />
    </li>
  )
}

// Lista de artículos, eventos o críticas, por años (#83). En el escritorio, el año va en grande al
// lado de sus entradas y se queda quieto mientras pasan; en el móvil hay arriba un enlace a cada uno.
// Si hay eventos por terminar (#53), salen antes, en «Próximos», empezando por el más cercano.
export default async function ListaEntradas ({ seccion }) {
  const { nombre } = ENTIDADES[seccion]
  const todas = await cargarEntradas(seccion)
  const hoy = fechaEnMadrid()
  const esProxima = ({ fin }) => seccion === 'eventos' && fin && fin >= hoy
  const proximas = todas.filter(esProxima).reverse()
  const anios = [...Map.groupBy(todas.filter((entrada) => !esProxima(entrada)), ({ anio }) => anio)]
  const idAnio = (anio) => `anio-${anio || 'sin-fecha'}`

  return (
    <div className={`${styles.pagina} ${styles.lista} ${styles[seccion]}`}>
      <Velo />
      <IrALaEntrada />
      <h1>{nombre}</h1>
      <p className={styles.lema}>{SECCIONES[seccion].lema}</p>
      {proximas.length > 0 && (
        <>
          <section className={styles.proximas}>
            <h2 className={styles.apartado}>Próximos</h2>
            <ol>{proximas.map((entrada) => <Proxima key={entrada.id} entrada={entrada} />)}</ol>
          </section>
          {anios.length > 0 && <h2 className={styles.apartado}>Anteriores</h2>}
        </>
      )}
      {anios.length > 1 && (
        <nav className={styles.anios} aria-label='Ir a un año'>
          {anios.map(([anio]) => <a key={anio} href={`#${idAnio(anio)}`}>{anio || 'Sin fecha'}</a>)}
        </nav>
      )}
      {anios.map(([anio, entradas]) => (
        <section key={anio} id={idAnio(anio)} className={styles.grupo}>
          <h2>{anio || 'Sin fecha'}</h2>
          <ol>
            {entradas.map((entrada) => <Entrada key={entrada.id} seccion={seccion} entrada={entrada} />)}
          </ol>
        </section>
      ))}
      {!anios.length && <p className={styles.lema}>Todavía no hay nada publicado.</p>}
    </div>
  )
}
