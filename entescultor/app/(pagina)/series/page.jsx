import React from 'react'
import ListaSeries from '@/components/listaSeries'
import { Seccion } from '@/components/seccion'
import { metadatos } from '@/lib/metadatos'
import styles from '@/styles/series.module.css'
import { getAllSeries } from '@/services/series'

// Siempre dinámica: si no, Next intenta prerenderizarla y getAllSeries registra el aviso como error
export const dynamic = 'force-dynamic'

export const metadata = metadatos({
  titulo: 'Series',
  descripcion: 'Todas las series de esculturas de Indalecio Pérez Entrena, con las fotos, los materiales y las medidas de cada obra.',
  ruta: '/series',
})

// Las series se cargan en el servidor: la página llega ya con su contenido
export default async function Series () {
  // Una serie recién creada no tiene portada hasta que se le añade una obra con fotos
  const series = (await getAllSeries()).filter(({ image }) => image)

  return (
    <div className={styles.pagina}>
      <div className={styles.intro}>
        <Seccion titulo='Series' info='Desliza para recorrer las series y pulsa una para ver sus obras' />
      </div>
      <ListaSeries series={series} />
    </div>
  )
}
