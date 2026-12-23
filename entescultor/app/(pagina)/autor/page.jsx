import React from 'react'
import styles from '@/styles/seccion.module.css'
import stylesMain from '@/styles/main.module.css'
import ListaAutor from '@/components/listaAutor'
import { Seccion } from '@/components/seccion'
import { metadatos, resumir } from '@/lib/metadatos'
import { getAutor } from '@/services/autor'

// El principio de la biografía y su foto
export async function generateMetadata () {
  const [autor] = await getAutor()
  return metadatos({ titulo: 'Autor', descripcion: resumir(autor.texto), ruta: '/autor', imagen: autor.image })
}

export default async function Autor () {
  return (
    <div>
      <div className={stylesMain.main}>
        <Seccion titulo={'Autor'} info={'Indalecio Pérez Entrena'} />
        <div className={styles.marco}>
          <ListaAutor/>
        </div>
      </div>
    </div>
  )
}
