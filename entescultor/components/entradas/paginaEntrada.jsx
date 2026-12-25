import React from 'react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import Compartir from '@/components/compartir'
import Velo from '@/components/velo'
import { ENTIDADES } from '@/lib/entidades'
import { cargarEntradas, enlaceMapa, parrafos } from '@/lib/entradas'
import { metadatos, resumir } from '@/lib/metadatos'
import { getMedidas } from '@/services/proporciones'
import styles from '@/styles/entradas.module.css'
import FotosEntrada from './fotosEntrada'
import MapaEvento from './mapaEvento'
import VideoEvento from './videoEvento'

// La entrada y las de su sección, en orden. Un enlace con el id lleva a su dirección.
const cargar = async (seccion, params) => {
  const { entrada: clave } = await params
  const entradas = await cargarEntradas(seccion)
  const indice = entradas.findIndex((entrada) => entrada.clave === clave)
  if (indice >= 0) return { entradas, indice }

  const conId = entradas.find(({ id }) => id === clave)
  if (!conId) notFound()
  redirect(conId.ruta)
}

// Las páginas que se dejan hechas al desplegar (#51)
export const paginasEntradas = async (seccion) => (await cargarEntradas(seccion)).map(({ clave }) => ({ entrada: clave }))

export const metadatosEntrada = async (seccion, params) => {
  const { entradas, indice } = await cargar(seccion, params)
  const { titulo, fecha, texto, ruta, fotos } = entradas[indice]
  return metadatos({
    titulo: seccion === 'criticas' ? `Crítica de ${titulo}` : titulo,
    descripcion: resumir(texto || [`${titulo.replace(/\.$/, '')}.`, fecha].filter(Boolean).join(' ')),
    ruta,
    imagen: fotos[0],
  })
}

// Página de un artículo, un evento o una crítica (#83)
export default async function PaginaEntrada ({ seccion, params }) {
  const { entradas, indice } = await cargar(seccion, params)
  const { titulo, fecha, texto, fotos, enlaces, video, lugar, horario } = entradas[indice]
  const medidas = await Promise.all(fotos.map(getMedidas))
  const imagenes = fotos.map((src, i) => ({ src, alt: fotos.length > 1 ? `${titulo} (foto ${i + 1} de ${fotos.length})` : titulo, ...medidas[i] }))
  const { nombre } = ENTIDADES[seccion]

  const vecina = (otra, texto, clase) => otra && (
    <Link href={otra.ruta} className={clase}>
      <span>{texto}</span>
      <b>{otra.titulo}</b>
    </Link>
  )

  return (
    <article className={`${styles.pagina} ${styles[seccion]}`}>
      <Velo />
      <div className={styles.hoja}>
        <header className={styles.ficha}>
          <p className={styles.datos}><Link href={`/${seccion}`}>{nombre}</Link></p>
          <h1>{titulo}</h1>
          {(fecha || horario) && <p className={styles.fecha}>{fecha}{fecha && horario && <br />}{horario}</p>}
          {lugar && <p className={styles.fecha}>{lugar}</p>}
          <div className={styles.acciones}>
            {enlaces.map(({ url, medio }) => (
              <a key={url} className={styles.boton} href={url} target='_blank' rel='noreferrer'>Leer en {medio}</a>
            ))}
            <Compartir titulo={titulo} />
          </div>
        </header>
        <div className={styles.cuerpo}>
          {video && <VideoEvento url={video} titulo={titulo} />}
          {/* En los eventos manda la primera foto; en lo demás, el texto */}
          <FotosEntrada imagenes={imagenes} antes={seccion === 'eventos' && !video ? 1 : 0}>
            {texto && <div className={styles.texto}>{parrafos(texto).map((parrafo, i) => <p key={i}>{parrafo}</p>)}</div>}
          </FotosEntrada>
          {lugar && <MapaEvento lugar={lugar} enlace={enlaceMapa(lugar)} />}
        </div>
      </div>
      {entradas.length > 1 && (
        <nav className={styles.vecinas} aria-label={`Más ${nombre.toLowerCase()}`}>
          {vecina(entradas[indice - 1], 'Más reciente')}
          {vecina(entradas[indice + 1], 'Anterior', styles.anterior)}
        </nav>
      )}
    </article>
  )
}
