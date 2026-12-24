import React from 'react'
import FormularioContacto from '@/components/formularioContacto'
import Velo from '@/components/velo'
import { metadatos } from '@/lib/metadatos'
import styles from '@/styles/contacto.module.css'

export const metadata = metadatos({
  titulo: 'Contacto',
  descripcion: 'Escribe al escultor Indalecio Pérez Entrena para preguntar por una obra, una exposición o cualquier otra cosa.',
  ruta: '/contacto',
})

// Página de contacto (#52)
export default function Contacto () {
  return (
    <div className={styles.pagina}>
      <Velo />
      <div>
        <h1>Contacto</h1>
        <p className={styles.lema}>Escribe para preguntar por una obra, una exposición o cualquier otra cosa.</p>
      </div>
      <FormularioContacto />
    </div>
  )
}
