import React from 'react'
import Link from 'next/link'
import ImagenCarga from '@/components/skeleton/imagenCarga'
import { mayuscula } from '@/lib/entidades'
import { rutaObra } from '@/lib/obra'
import { imagenPortada } from '@/lib/portada'
import styles from '@/styles/portada.module.css'

// Lo que ocupa la foto, que es cuadrada y llena su hueco (styles/portada.module.css)
const ANCHO_FOTO = '(min-width: 640px) and (orientation: landscape) max(66vw, 100vh), (min-width: 1024px) max(66vw, 100vh), max(100vw, 66vh)'

// Cuándo se ve la foto a la derecha, con el recorte del ordenador (la misma condición que en el CSS)
const ORDENADOR = '(min-width: 640px) and (orientation: landscape), (min-width: 1024px)'

// Algunas obras describen el material con una frase entera, que aquí no cabe
const MATERIAL_MAX = 45

// El texto y el botón. `children` es la obra que ha tocado.
export function Portada ({ children }) {
  return (
    <div className={styles.portada}>
      <h1 className={styles.nombre}>Indalecio <br />Pérez Entrena</h1>
      <p className={styles.linea}>Escultor en mármol, madera y acero.</p>
      <Link href='/series' className={styles.boton}>Ver las obras</Link>
      <div className={styles.pieFoto}>{children}</div>
    </div>
  )
}

// `previas` son las miniaturas del ordenador y del móvil; la segunda, solo si tiene su propio recorte
export function ObraPortada ({ obra, previas: [previa, previaMovil] }) {
  const { foto, recorte, movil } = obra.portada
  const { srcSet, sizes } = imagenPortada({ foto, recorte }, ANCHO_FOTO)
  const titulo = mayuscula(obra.title)
  const material = obra.material?.trim()

  return (
    <>
      <div className={styles.foto}>
        {(movil ? [[previaMovil, styles.soloMovil], [previa, styles.soloOrdenador]] : [[previa, '']]).map(([url, clase]) =>
          url && <div key={clase} className={`${styles.previa} ${clase}`} style={{ backgroundImage: `url(${url})` }} />)}
        <picture>
          {movil && <source media={ORDENADOR} srcSet={srcSet} sizes={sizes} />}
          <ImagenCarga {...imagenPortada({ foto, recorte: movil ?? recorte }, ANCHO_FOTO)} alt={`${titulo}, de la serie ${mayuscula(obra.serie)}`} fetchPriority='high' />
        </picture>
      </div>
      <Link href={rutaObra(obra.serie, obra)}>
        <span>{titulo}</span>
        {material && material.length <= MATERIAL_MAX && `, ${material.charAt(0).toLowerCase()}${material.slice(1)}`}
      </Link>
    </>
  )
}

// El dibujo está en el layout; esta marca hace que se vea
export const DibujoPortada = () => <i className={styles.dibujo} hidden />
