import React from 'react'
import Link from 'next/link'
import DatosEstructurados from '@/components/datosEstructurados'
import ImagenCarga from '@/components/skeleton/imagenCarga'
import Trayectoria from '@/components/trayectoria'
import Velo from '@/components/velo'
import { imagenCloudinary } from '@/lib/cloudinary'
import { datosAutor } from '@/lib/datosEstructurados'
import { cargarEntradas, parrafos } from '@/lib/entradas'
import { mayuscula } from '@/lib/entidades'
import { NOMBRE, OFICIO, metadatos, resumir } from '@/lib/metadatos'
import { getAutor } from '@/services/autor'
import styles from '@/styles/autor.module.css'

// El principio de la biografía y su foto
export async function generateMetadata () {
  const [autor] = await getAutor()
  return metadatos({ titulo: 'Autor', descripcion: resumir(autor.texto), ruta: '/autor', imagen: autor.image })
}

// Una frase de la crítica de Cayetano Anibal (1993). Solo sale si esa crítica sigue en la web y la contiene.
const FRASE = 'Sus formas se elevan como helicoides o se prolongan desde sus propios núcleos; cascadas, giros y volutas en piedra o metal'

// El texto en que cuenta por qué trabaja en escultura, con las fotos del taller (#54). Sin texto, no sale.
function Trabajo ({ titulo, texto, fotos }) {
  if (!texto) return null
  return (
    <section className={styles.trabajo}>
      {fotos.length > 0 && (
        <div className={styles.taller}>
          {fotos.map((foto, i) => (
            <img
              key={foto}
              alt={`El taller de ${NOMBRE}, foto ${i + 1} de ${fotos.length}`}
              {...imagenCloudinary(foto, '(min-width: 640px) and (orientation: landscape) 40vw, 100vw')}
              loading='lazy'
            />
          ))}
        </div>
      )}
      <div className={styles.escrito}>
        <h2>{titulo || 'Sobre su trabajo'}</h2>
        <div className={styles.texto}>
          {parrafos(texto).map((parrafo, i) => <p key={i}>{parrafo}</p>)}
        </div>
      </div>
    </section>
  )
}

export default async function Autor () {
  const [[autor], criticas] = await Promise.all([getAutor(), cargarEntradas('criticas')])
  const critica = criticas.find(({ texto }) => texto.includes(FRASE))

  return (
    <div className={styles.pagina}>
      <Velo />
      <DatosEstructurados datos={datosAutor(autor)} />
      <div className={styles.hoja}>
        {autor.image && (
          <div className={styles.marco}>
            <ImagenCarga
              alt={`Retrato de ${NOMBRE}`}
              {...imagenCloudinary(autor.image, '(min-width: 640px) and (orientation: landscape) 60vw, 150vw')}
              className={styles.retrato}
            />
          </div>
        )}
        <div className={styles.bio}>
          <h1>{NOMBRE}</h1>
          <p className={styles.oficio}>{mayuscula(OFICIO)}</p>
          <div className={styles.texto}>
            {parrafos(autor.texto).map((parrafo, i) => <p key={i}>{parrafo}</p>)}
          </div>
          <Link href='/series' className={styles.boton}>Ver las obras</Link>
        </div>
      </div>
      <Trabajo titulo={autor.tituloTrabajo} texto={autor.textoTrabajo} fotos={(autor.images || []).slice(1)} />
      <Trayectoria />
      {critica && (
        <figure className={styles.cita}>
          <blockquote>«{FRASE}…»</blockquote>
          <figcaption>{critica.titulo}, {critica.anio}. <Link href={critica.ruta}>Leer la crítica</Link></figcaption>
        </figure>
      )}
      <Link href='/privacidad' className={styles.privacidad}>Privacidad</Link>
    </div>
  )
}
