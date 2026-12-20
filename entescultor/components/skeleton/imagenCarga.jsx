'use client'

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

/*
 * <img> que avisa de su carga: mientras se descarga lleva data-carga='cargando'
 * (invisible, con el hueco con brillo del contenedor data-hueco-imagen detrás) y al
 * llegar aparece con un fundido (estilos en globals.css). Antes de hidratar no se toca
 * nada, así que sin JavaScript la imagen se ve como siempre.
 */
const ImagenCarga = forwardRef(function ImagenCarga ({ onLoad, onError, ...props }, ref) {
  const imgRef = useRef(null)
  const [estado, setEstado] = useState(null)
  useImperativeHandle(ref, () => imgRef.current)

  useEffect(() => {
    const img = imgRef.current
    setEstado(img && img.complete && img.naturalWidth > 0 ? 'lista' : 'cargando')
  }, [props.src])

  return (
    <img
      ref={imgRef}
      {...props}
      data-carga={estado ?? undefined}
      onLoad={(e) => { setEstado('lista'); onLoad?.(e) }}
      onError={(e) => { setEstado('lista'); onError?.(e) }}
    />
  )
})

export default ImagenCarga
