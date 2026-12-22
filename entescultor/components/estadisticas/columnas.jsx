import React, { useState } from 'react'
import styles from '@/styles/panel.module.css'
import { numero } from '@/lib/formatoEstadisticas'

// Columnas pequeñas con la más alta destacada. Arriba se lee la destacada o la que se señale.
// - datos: [{ nombre, etiqueta, valor }]; las que no tienen etiqueta no la muestran en el eje
export default function Columnas ({ titulo, datos, unidad }) {
  const [elegida, setElegida] = useState(null)
  const maximo = Math.max(...datos.map((d) => d.valor))
  const mejor = datos.findIndex((d) => d.valor === maximo)
  const leida = datos[elegida ?? mejor]

  return (
    <div>
      <p className={styles.lectura}>
        <span>{titulo}</span>
        <span><strong>{leida.nombre}</strong>: {numero(leida.valor)} {unidad}</span>
      </p>
      <ul className={styles.columnas} onPointerLeave={() => setElegida(null)}>
        {datos.map((d, i) => (
          <li
            key={d.nombre}
            aria-label={`${d.nombre}: ${numero(d.valor)} ${unidad}`}
            onPointerEnter={() => setElegida(i)}
          >
            <span className={styles.carril}>
              <span
                className={`${styles.columna} ${i === mejor ? styles.destacada : ''}`}
                style={{ height: maximo ? `${(d.valor / maximo) * 100}%` : 0 }}
              />
            </span>
            <span className={styles.etiqueta} aria-hidden='true'>{d.etiqueta}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
