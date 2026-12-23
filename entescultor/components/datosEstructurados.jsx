import React from 'react'

// Datos para los buscadores (lib/datosEstructurados.js). No se ven en la página.
// Se escapa «<» para que un texto del panel no pueda cerrar el <script>.
export default function DatosEstructurados ({ datos }) {
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, '\\u003c') }}
    />
  )
}
