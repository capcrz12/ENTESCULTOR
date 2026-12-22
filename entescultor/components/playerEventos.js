'use client'

import React, { useState } from 'react'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import Slider from 'react-slick'
import VideoEvento from './videoEvento'
import { useElementoEnlazado } from './useElementoEnlazado'
import VisorImagenes from './visorImagenes'
import visor from '@/styles/visor.module.css'
import styles from '@/styles/eventos.module.css'
import Link from 'next/link'
import { imagenCloudinary } from '@/lib/cloudinary'

export default function PlayerEventos({ eventos }) {
  const carrusel = useElementoEnlazado(eventos)
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  }

  // Al pasar a otro evento cambia la clave de los vídeos: el que estuviera sonando se para
  const [paso, setPaso] = useState(0)

  // Imágenes de la entrada abierta en el visor y con cuál se abre
  const [ampliada, setAmpliada] = useState(null)
  const ampliar = (evento, indice) => setAmpliada({
    imagenes: evento.images.map((src) => ({ src, alt: evento.title })),
    indice,
  })

  return (
    <>
      <Slider ref={carrusel} {...settings} className={styles.seccion} beforeChange={() => setPaso((n) => n + 1)}>
        {eventos.map((evento) => (
          <article key={evento.id} className={styles.completo}>
            <h3 className={styles.title}>{evento.title}</h3>
            <div>
              <p className={styles.fecha}>{evento.fecha}</p>
              <p className={styles.nota}>{evento.nota}</p>
              {evento.enlace !== undefined && evento.enlace !== '' && (
                <Link
                  href={evento.enlace}
                  target="_blank"
                  className={styles.fecha}
                >
                  {evento.enlace}
                </Link>
              )}
              {evento.url && (
                <VideoEvento
                  key={paso}
                  url={evento.url}
                  titulo={evento.title}
                  portada={evento.images[0]}
                />
              )}

              {evento.images.length !== 0 && (
                <div className={styles.imagenes}>
                  <Slider {...settings} className={styles.carrusel}>
                    {evento.images.map((image, i) => (
                      <div key={image}>
                        <button
                          type="button"
                          className={visor.abrir}
                          aria-label={`Ampliar imagen ${i + 1} de ${evento.images.length}`}
                          onClick={() => ampliar(evento, i)}
                        >
                          <img
                            alt={evento.title}
                            {...imagenCloudinary(image, '(min-width: 1024px) 60vw, 90vw')}
                            className={styles.image}
                          />
                        </button>
                      </div>
                    ))}
                  </Slider>
                </div>
              )}
            </div>
          </article>
        ))}
      </Slider>
      <VisorImagenes
        imagenes={ampliada?.imagenes ?? []}
        indice={ampliada ? ampliada.indice : null}
        onCerrar={() => setAmpliada(null)}
      />
    </>
  )
}
