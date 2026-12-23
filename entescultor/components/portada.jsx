import React from 'react'
import Link from 'next/link'
import ImagenCarga from '@/components/skeleton/imagenCarga'
import { mayuscula } from '@/lib/entidades'
import { rutaObra } from '@/lib/obra'
import { imagenPortada } from '@/lib/portada'
import styles from '@/styles/portada.module.css'

// Lo que ocupa la foto, que es cuadrada y llena su hueco (styles/portada.module.css)
const ANCHO_FOTO = '(min-width: 640px) and (orientation: landscape) max(66vw, 100vh), (min-width: 1024px) max(66vw, 100vh), max(100vw, 66vh)'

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

export function ObraPortada ({ obra, opcion, previa }) {
  const titulo = mayuscula(obra.title)
  const material = obra.material?.trim()

  return (
    <>
      <div className={styles.foto}>
        {previa && <div className={styles.previa} style={{ backgroundImage: `url(${previa})` }} />}
        <ImagenCarga {...imagenPortada(opcion, ANCHO_FOTO)} alt={titulo} fetchPriority='high' />
      </div>
      <Link href={rutaObra(obra.serieId.name, obra)}>
        <span>{titulo}</span>
        {material && material.length <= MATERIAL_MAX && `, ${material.charAt(0).toLowerCase()}${material.slice(1)}`}
      </Link>
    </>
  )
}

// El dibujo está en el layout; esta marca hace que se vea
export const DibujoPortada = () => <i className={styles.dibujo} hidden />
