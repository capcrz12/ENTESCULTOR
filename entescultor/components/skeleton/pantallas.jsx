import React from 'react'
import { Seccion } from '@/components/seccion'
import Velo from '@/components/velo'
import { ENTIDADES } from '@/lib/entidades'
import { SECCIONES } from '@/lib/entradas'
import { NOMBRE } from '@/lib/metadatos'
import { Cargando, Parrafo, Skeleton } from './skeleton'
import esqueleto from '@/styles/skeleton.module.css'
import seccion from '@/styles/seccion.module.css'
import autor from '@/styles/autor.module.css'
import entradas from '@/styles/entradas.module.css'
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
      <Velo />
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

// Autor (#83): retrato y biografía
export function CargaAutor () {
  return (
    <Cargando className={autor.pagina} etiqueta='Cargando la biografía'>
      <Velo />
      <div className={autor.hoja}>
        <div className={autor.marco}><Skeleton className={`${autor.retrato} ${esqueleto.retrato}`} /></div>
        <div className={autor.bio}>
          <h1>{NOMBRE}</h1>
          <div className={autor.texto}><Parrafo lineas={12} /></div>
        </div>
      </div>
    </Cargando>
  )
}

// Lista de artículos, eventos o críticas (#83): el título y la entradilla son fijos
export function CargaEntradas ({ seccion }) {
  const { nombre } = ENTIDADES[seccion]
  return (
    <Cargando className={`${entradas.pagina} ${entradas.lista} ${entradas[seccion]}`} etiqueta={`Cargando: ${nombre}`}>
      <Velo />
      <h1>{nombre}</h1>
      <p className={entradas.lema}>{SECCIONES[seccion].lema}</p>
      <div className={entradas.anios}><Skeleton ancho='min(18rem, 80%)' className={esqueleto.anios} /></div>
      <div className={entradas.grupo}>
        <h2><Skeleton tipo='titulo' ancho='2.2em' /></h2>
        <div>
          {[0, 1, 2].map((i) => (
            <div key={i} className={entradas.entrada}>
              <div><Skeleton ancho='8em' alto='0.75em' /><Skeleton tipo='titulo' ancho='min(18em, 85%)' alto='1.5rem' /></div>
              {seccion !== 'criticas' && <div className={entradas.foto}><div className={`${entradas.recorte} ${esqueleto.recorte}`} /></div>}
              <div className={entradas.extracto}><Parrafo lineas={3} /></div>
            </div>
          ))}
        </div>
      </div>
    </Cargando>
  )
}

// Página de un artículo, un evento o una crítica (#83)
export function CargaEntrada () {
  return (
    <Cargando className={entradas.pagina} etiqueta='Cargando'>
      <Velo />
      <div className={entradas.hoja}>
        <div className={entradas.ficha}>
          <Skeleton ancho='5em' alto='0.75em' />
          <Skeleton tipo='titulo' ancho='90%' alto='2rem' />
          <Skeleton tipo='titulo' ancho='60%' alto='2rem' />
          <Skeleton ancho='9em' />
        </div>
        <div className={entradas.cuerpo}><div className={entradas.texto}><Parrafo lineas={8} /></div></div>
      </div>
    </Cargando>
  )
}
