'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import Bloque from './estadisticas/bloque'
import { NUEVO, rutaEntidad } from '@/lib/entidades'
import { fechaCompleta } from '@/lib/fechas'

const cuandoFue = ({ dias, fecha }) => {
  if (dias <= 0) return 'Hoy'
  if (dias === 1) return 'Ayer'
  return dias < 30 ? `Hace ${dias} días` : fechaCompleta(fecha)
}
const cuantoFalta = (dias) => dias === 0 ? 'Es hoy' : dias === 1 ? 'Es mañana' : `Faltan ${dias} días`

const VISIBLES = 5

// Lo que falta por completar en obras y series: cada aviso lleva a la ficha donde se arregla
export function Pendientes ({ pendientes }) {
  const [abierta, setAbierta] = useState(false)

  return (
    <section className={styles.pendientes}>
      <h2>Por completar</h2>
      {pendientes.length ? (
        <ul>
          {pendientes.slice(0, abierta ? undefined : VISIBLES).map(({ clave, nombre, falta, href }) => (
            <li key={clave}>
              <Link href={href}>{nombre}</Link>
              <p>{falta}</p>
            </li>
          ))}
        </ul>
      ) : <p>Todo está completo.</p>}
      {pendientes.length > VISIBLES && (
        <button type='button' className={styles.enlace} aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
          {abierta ? 'Ver menos' : `Ver los ${pendientes.length}`}
        </button>
      )}
    </section>
  )
}

// Estado del contenido en el inicio del panel (#64): no depende del periodo elegido
export default function ResumenContenido ({ contadores, proximoEvento, actividad }) {
  return (
    <>
      <h2 className={styles.seccion}>Tu contenido</h2>
      <div className={styles.rejillaBloques}>
        <Bloque titulo='En la web'>
          <dl className={styles.contadores}>
            {contadores.map(({ nombre, total, href }) => (
              <div key={nombre}><dt><Link href={href}>{nombre}</Link></dt><dd>{total}</dd></div>
            ))}
          </dl>
        </Bloque>

        <Bloque titulo='Próximo evento'>
          {proximoEvento ? (
            <>
              <p><Link href={rutaEntidad('eventos', proximoEvento.id)}>{proximoEvento.titulo}</Link></p>
              <p>{cuantoFalta(proximoEvento.dias)}, {fechaCompleta(proximoEvento.fecha)}</p>
            </>
          ) : (
            <p>No hay eventos próximos. <Link href={rutaEntidad('eventos', NUEVO)}>Añadir uno</Link></p>
          )}
        </Bloque>

        <Bloque titulo='Lo último que has añadido'>
          {actividad.length ? (
            <ul className={styles.actividad}>
              {actividad.map((alta) => (
                <li key={alta.id}>
                  <span>Añadiste {alta.que} <Link href={alta.href}>{alta.nombre}</Link></span>
                  <small>{cuandoFue(alta)}</small>
                </li>
              ))}
            </ul>
          ) : <p>Aún no has añadido nada.</p>}
        </Bloque>
      </div>
    </>
  )
}
