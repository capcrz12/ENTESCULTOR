import React from 'react'
import Link from 'next/link'
import IrALaEntrada from './entradas/irALaEntrada'
import { imagenCloudinary } from '@/lib/cloudinary'
import { cargarTrayectoria } from '@/lib/trayectoria'
import styles from '@/styles/trayectoria.module.css'

function Momento ({ titulo, ruta, detalle, foto }) {
  return (
    <li className={foto ? styles.conFoto : undefined}>
      <div>
        <h4>{ruta ? <Link href={ruta}>{titulo}</Link> : titulo}</h4>
        {detalle && <p>{detalle}</p>}
      </div>
      {foto && <img alt='' {...imagenCloudinary(foto, '(min-width: 1024px) 13rem, 6.5rem')} loading='lazy' />}
    </li>
  )
}

// Línea de tiempo de la página del autor (#54), de lo más reciente a lo más antiguo. Los eventos y los
// artículos enlazan a su página; los hitos no la tienen. En el escritorio, los años van a la izquierda.
export default async function Trayectoria () {
  const periodos = [...Map.groupBy(await cargarTrayectoria(), ({ periodo }) => periodo)]
  if (!periodos.length) return null

  return (
    <section id='trayectoria' className={styles.trayectoria}>
      <IrALaEntrada /> {/* con /autor#trayectoria, desde el panel */}
      <h2>Trayectoria</h2>
      <ol>
        {periodos.map(([periodo, momentos]) => (
          <li key={periodo} className={styles.periodo}>
            <h3>{periodo || 'Sin fecha'}</h3>
            <ul>{momentos.map((momento) => <Momento key={momento.id} {...momento} />)}</ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
