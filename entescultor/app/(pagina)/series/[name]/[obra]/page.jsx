import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import Compartir from '@/components/compartir'
import FotosObra from '@/components/fotosObra'
import { fotoDeListado, urlCloudinary } from '@/lib/cloudinary'
import { mayuscula } from '@/lib/entidades'
import { dimensiones, rutaObra } from '@/lib/obra'
import { textoPeriodo } from '@/lib/periodo'
import fondo from '@/public/fondos/fondo.jpg'
import { getObraBySlug, getObrasBySerie } from '@/services/obras'
import { getProporciones } from '@/services/proporciones'
import styles from '@/styles/obra.module.css'

// La obra y las de su serie, en orden. Si la dirección es antigua (la obra ha cambiado de serie,
// la serie de nombre o el enlace lleva el id), lleva a la actual.
const cargar = async (params) => {
  const { name, obra: slug } = await params
  const obras = await getObrasBySerie(name) || []
  const indice = obras.findIndex((obra) => (obra.slug || obra.id) === slug)
  if (indice >= 0) return { serie: decodeURIComponent(name), obras, indice }

  const obra = await getObraBySlug(slug)
  if (!obra?.serieId) notFound() // no existe o no tiene serie, y entonces no se ve en la web
  redirect(rutaObra(obra.serieId.name, obra))
}

export async function generateMetadata ({ params }) {
  const { serie, obras, indice } = await cargar(params)
  const obra = obras[indice]
  const titulo = [mayuscula(obra.title), textoPeriodo(obra)].filter(Boolean).join(', ')
  const texto = (obra.descripcion || '').replace(/\s+/g, ' ')
  const description = texto
    ? texto.length > 160 ? `${texto.slice(0, 157).replace(/\s\S*$/, '')}…` : texto
    : [`Escultura de Indalecio Pérez Entrena, de la serie ${mayuscula(serie)}`, obra.material, dimensiones(obra)].filter(Boolean).join('. ')
  return {
    title: `${titulo} · ENTESCULTOR`,
    description,
    openGraph: {
      title: titulo,
      description,
      siteName: 'ENTESCULTOR',
      locale: 'es_ES',
      images: obra.images.slice(0, 1).map((foto) => urlCloudinary(foto, 1200)),
    },
  }
}

// Página de una obra (#42)
export default async function ObraPage ({ params }) {
  const { serie, obras, indice } = await cargar(params)
  const obra = obras[indice]
  const proporciones = await getProporciones(obra.images)
  const periodo = textoPeriodo(obra)
  const medidas = dimensiones(obra)
  const rutaSerie = `/series/${encodeURIComponent(serie)}`
  const otras = obras.filter((otra) => otra !== obra)

  const vecina = (otra, texto, clase = '') => otra && (
    <Link href={rutaObra(serie, otra)} className={`${styles.vecina} ${clase}`}>
      <span>{texto}</span>
      {mayuscula(otra.title)}
    </Link>
  )

  return (
    <article className={styles.pagina}>
      {/* El mismo dibujo de fondo que el layout: tapa lo que pasa tras el header y difumina
          las fotos en el borde de abajo (obra.module.css) */}
      {[styles.velo, `${styles.velo} ${styles.veloFotos}`].map((clase) => (
        <div key={clase} className={clase} aria-hidden='true'>
          <Image className='imagen_fondo' src={fondo} alt='' sizes='78vmin' />
        </div>
      ))}

      <FotosObra obra={{ id: obra.id, title: mayuscula(obra.title), images: obra.images }} proporciones={proporciones}>
        <div>
          <p className={styles.serie}>Serie <Link href={rutaSerie}>{mayuscula(serie)}</Link></p>
          <h1 className={styles.titulo}>{mayuscula(obra.title)}</h1>
          {periodo && <p className={styles.periodo}>{periodo}</p>}
        </div>
        {(obra.material || medidas) && (
          <dl className={styles.datos}>
            {obra.material && <div><dt>Material</dt><dd>{mayuscula(obra.material)}</dd></div>}
            {medidas && <div><dt>Alto × ancho × largo</dt><dd>{medidas}</dd></div>}
          </dl>
        )}
        {obra.descripcion && <p className={styles.texto}>{obra.descripcion}</p>}
        <Compartir titulo={mayuscula(obra.title)} />
      </FotosObra>

      {otras.length > 0 && (
        <>
          <section className={styles.otras}>
            <h2>Otras obras de {mayuscula(serie)}</h2>
            <ul>
              {otras.map((otra) => (
                <li key={otra.id}>
                  <Link href={rutaObra(serie, otra)}>
                    {otra.images[0] && <img src={fotoDeListado(otra.images[0])} alt='' loading='lazy' />}
                    <span>{mayuscula(otra.title)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <nav className={styles.vecinas} aria-label='Obras de la serie'>
            {vecina(obras[indice - 1], 'Anterior')}
            {vecina(obras[indice + 1], 'Siguiente', styles.siguiente)}
          </nav>
        </>
      )}
    </article>
  )
}
