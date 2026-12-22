import React from 'react'
import { Seccion } from '@/components/seccion'
import { Cargando, Parrafo, Skeleton } from './skeleton'
import esqueleto from '@/styles/skeleton.module.css'
import seccion from '@/styles/seccion.module.css'
import main from '@/styles/main.module.css'
import series from '@/styles/series.module.css'
import obra from '@/styles/obra.module.css'
import obras from '@/styles/obras.module.css'

/*
 * Pantallas de carga de cada ruta (loading.jsx). Usan las mismas clases que la página
 * real, así que el contenido aparece en el mismo sitio que su skeleton, sin saltos.
 * Los textos fijos (títulos de sección) se ven ya de verdad; solo lo que llega del
 * backend es skeleton.
 */

// Portada: el título y el texto son fijos; falta el botón del recorrido
export function CargaInicio () {
  return (
    <Cargando className={`${seccion.presentacion} ${seccion.portada}`} etiqueta='Cargando la portada'>
      <div className={seccion.indalecio}>Indalecio <br />Pérez Entrena</div>
      <div className={seccion.info}>Pulsa el play para realizar un recorrido a través de las series y obras del autor, Indalecio Pérez Entrena</div>
      <div className={seccion.play}>
        <Skeleton tipo='circulo' ancho='48px' />
        <div className={seccion.separador} />
        <div className={seccion.recorrido}>INICIAR RECORRIDO</div>
      </div>
    </Cargando>
  )
}

// Listado de series (#61): la intro y la primera tarjeta
export function CargaSeries () {
  return (
    <Cargando className={series.pagina} etiqueta='Cargando las series'>
      <div className={series.intro}>
        <Seccion titulo='Series' info='Desliza para recorrer las series y pulsa una para ver sus obras' />
      </div>
      <div className={series.contenedor}>
        <div className={series.serie}>
          <Skeleton tipo='imagen' className={esqueleto.imagenSerie} />
          <span className={`${series.rotulo} ${esqueleto.rotuloSerie}`}>
            <Skeleton ancho='9em' alto='0.75em' />
            <Skeleton tipo='titulo' ancho='min(14rem, 70%)' alto='var(--fs-xl)' />
          </span>
        </div>
      </div>
    </Cargando>
  )
}

// Obras de una serie (#42): barra con la serie y una obra (portada y título)
export function CargaObras () {
  return (
    <Cargando className={obras.recorrido} etiqueta='Cargando las obras'>
      <div className={obras.barra}>
        <div className={obras.cabecera}>
          <div className={`${obras.nombreSerie} ${esqueleto.nombreSerie}`}>
            <Skeleton tipo='titulo' ancho='min(8em, 100%)' />
          </div>
          <Skeleton ancho='7em' alto='0.75em' />
        </div>
      </div>
      <div className={obras.obra}>
        <div className={obras.enlace}>
          <div className={obras.marco}>
            <Skeleton tipo='imagen' className={esqueleto.fotoObra} />
          </div>
          <div className={obras.rotulo}>
            <Skeleton tipo='titulo' ancho='min(10em, 70%)' />
          </div>
        </div>
      </div>
    </Cargando>
  )
}

// Página de una obra (#42): la primera foto y la ficha
export function CargaObra () {
  return (
    <Cargando className={obra.pagina} etiqueta='Cargando la obra'>
      <div className={`${obra.hoja} ${obra.una}`}>
        <div className={obra.primera}>
          <Skeleton tipo='imagen' className={esqueleto.fotoFicha} />
        </div>
        <div className={obra.ficha}>
          <div>
            <Skeleton ancho='7em' alto='0.75em' />
            <Skeleton tipo='titulo' ancho='min(5em, 80%)' alto='var(--fs-titulo)' />
          </div>
          <Skeleton ancho='min(18em, 90%)' />
          <Parrafo lineas={4} />
        </div>
      </div>
    </Cargando>
  )
}

/*
 * Autor, artículos, eventos y críticas: título real a la izquierda y marco con el contenido.
 * Sin info, solo el título (como la página de artículos); con info, aunque sea '', también
 * la entradilla, que ocupa su hueco en la columna (autor, eventos y críticas).
 */
function CargaSeccion ({ titulo, info, etiqueta, children }) {
  return (
    <Cargando className={main.main} etiqueta={etiqueta}>
      {info === undefined
        ? <div className={seccion.presentacion}><div className={seccion.indalecio}>{titulo}</div></div>
        : <Seccion titulo={titulo} info={info} />}
      <div className={seccion.marco}>
        <div className={esqueleto.marco}>{children}</div>
      </div>
    </Cargando>
  )
}

export function CargaAutor () {
  return (
    <CargaSeccion titulo='Autor' info='Indalecio Pérez Entrena' etiqueta='Cargando la biografía'>
      <Parrafo lineas={6} />
      <Parrafo lineas={4} />
      <Skeleton tipo='imagen' className={esqueleto.imagenAutor} />
    </CargaSeccion>
  )
}

// Una entrada de artículos, eventos o críticas: título, fecha, texto e imagen
export function CargaEntradas ({ titulo, info, etiqueta }) {
  return (
    <CargaSeccion titulo={titulo} info={info} etiqueta={etiqueta}>
      <Skeleton tipo='titulo' ancho='min(20em, 85%)' alto='var(--fs-lg)' />
      <Skeleton ancho='6em' alto='0.75em' />
      <Parrafo lineas={5} />
      <Skeleton tipo='imagen' className={esqueleto.imagenEntrada} />
    </CargaSeccion>
  )
}
