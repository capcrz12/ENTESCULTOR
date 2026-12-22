'use client'

import Link from 'next/link'
import styles from '@/styles/articulos.module.css'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'
import React, { useState } from 'react'
import Slider from 'react-slick'
import { useElementoEnlazado } from './useElementoEnlazado'
import VisorImagenes from './visorImagenes'
import visor from '@/styles/visor.module.css'
import { imagenCloudinary } from '@/lib/cloudinary'

export default function CarruselArticulos({ articulos }) {
  // Imagen abierta en el visor: [{ src, alt }] o null
  const [ampliada, setAmpliada] = useState(null)

  const carrusel = useElementoEnlazado(articulos)
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  }

  return (
    <>
      <Slider ref={carrusel} {...settings} className={styles.seccion}>
        {articulos.map((articulo) => (
          <article key={articulo.id} className={styles.completo}>
            <h3 className={styles.title}>{articulo.title}</h3>
            <div className={styles.fecha}>{articulo.fecha}</div>
            <div className={styles.texto}>{articulo.texto}</div>
            <div className={styles.div_image}>
              {articulo.image !== '' && articulo.image !== undefined ? (
                <button
                  type="button"
                  className={visor.abrir}
                  aria-label={`Ampliar la imagen de «${articulo.title}»`}
                  onClick={() => setAmpliada([{ src: articulo.image, alt: articulo.title }])}
                >
                  <img
                    alt={articulo.title}
                    {...imagenCloudinary(articulo.image, '(min-width: 1024px) 60vw, 90vw')}
                    className={styles.image}
                  />
                </button>
              ) : (
                ''
              )}
            </div>
            {articulo.url && (
              <Link className={styles.enlace} href={articulo.url} target="_blank">
                - Enlace al artículo -
              </Link>
            )}
          </article>
        ))}
      </Slider>
      <VisorImagenes
        imagenes={ampliada ?? []}
        indice={ampliada ? 0 : null}
        onCerrar={() => setAmpliada(null)}
      />
    </>
  )
}
