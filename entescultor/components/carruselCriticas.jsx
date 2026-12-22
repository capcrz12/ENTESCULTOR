'use client'

import styles from '@/styles/criticas.module.css'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import React, { useState } from 'react'
import Slider from 'react-slick'
import { useElementoEnlazado } from './useElementoEnlazado'
import VisorImagenes from './visorImagenes'
import visor from '@/styles/visor.module.css'
import { imagenCloudinary } from '@/lib/cloudinary'

export default function CarruselCriticas({ criticas }) {
  const carrusel = useElementoEnlazado(criticas)
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  }

  // Imágenes de la entrada abierta en el visor y con cuál se abre
  const [ampliada, setAmpliada] = useState(null)
  const ampliar = (critica, indice) => setAmpliada({
    imagenes: critica.images.map((src) => ({ src, alt: `Crítica de ${critica.autor}` })),
    indice,
  })

  return (
    <>
      <Slider ref={carrusel} {...settings} className={styles.seccion}>
        {criticas.map((critica) => (
          <article key={critica.id} className={styles.completo}>
            <h3 className={styles.title}>{critica.autor}</h3>
            <div>
              <div className={styles.fecha}>{critica.fecha}</div>
              <div className={styles.texto}>{critica.texto}</div>
              {critica.images.length !== 0 ? (
                <div className={styles.imagenes}>
                  <Slider {...settings} className={styles.carrusel}>
                    {critica.images.map((image, i) => (
                      <div key={image}>
                        <button
                          type="button"
                          className={visor.abrir}
                          aria-label={`Ampliar imagen ${i + 1} de ${critica.images.length}`}
                          onClick={() => ampliar(critica, i)}
                        >
                          <img
                            alt={`Crítica de ${critica.autor}`}
                            {...imagenCloudinary(image, '(min-width: 1024px) 60vw, 90vw')}
                            className={styles.image}
                          />
                        </button>
                      </div>
                    ))}
                  </Slider>
                </div>
              ) : (
                ''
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
