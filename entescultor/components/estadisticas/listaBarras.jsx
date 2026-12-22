import React, { useState } from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import { numero } from '@/lib/formatoEstadisticas'
import { miniaturaCloudinary } from '@/lib/cloudinary'

// Ranking con una barra por elemento, proporcional al mayor (o a `escala`).
// - elementos: [{ id, nombre, valor, detalle, imagen, href }] ya ordenados
// - porcentaje: enseña también qué parte del total es cada uno
// - visibles: cuántos se ven antes de pulsar «Ver todas»
export default function ListaBarras ({ elementos, porcentaje = false, escala, visibles = 5, verTodo = 'Ver todos' }) {
  const [abierta, setAbierta] = useState(false)
  const total = elementos.reduce((suma, e) => suma + e.valor, 0)
  const maximo = escala || Math.max(...elementos.map((e) => e.valor), 1)
  const conImagen = elementos.some((e) => e.imagen)

  return (
    <>
      <ol className={styles.lista}>
        {elementos.slice(0, abierta ? undefined : visibles).map((e) => (
          <li key={e.id}>
            {conImagen && (e.imagen
              ? <img className={styles.miniatura} src={miniaturaCloudinary(e.imagen, 40)} alt='' width='40' height='40' loading='lazy' />
              : <span className={styles.miniatura} />)}
            <div className={styles.fila}>
              <span className={styles.nombre}>
                {e.href ? <Link href={e.href}>{e.nombre}</Link> : e.nombre}
                {e.detalle && <small>{e.detalle}</small>}
              </span>
              <span className={styles.valor}>
                {porcentaje && <small>{numero(e.valor)}</small>}
                <strong>{porcentaje ? `${Math.round((e.valor / total) * 100) || 0} %` : numero(e.valor)}</strong>
              </span>
              <span className={styles.pista}>
                <span style={{ width: `${(e.valor / maximo) * 100}%` }} />
              </span>
            </div>
          </li>
        ))}
      </ol>
      {elementos.length > visibles && (
        <button type='button' className={styles.verTodo} onClick={() => setAbierta(!abierta)} aria-expanded={abierta}>
          {abierta ? 'Ver menos' : `${verTodo} (${elementos.length})`}
        </button>
      )}
    </>
  )
}
