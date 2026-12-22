import React from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import Bloque from './estadisticas/bloque'
import { rutaEntidad } from '@/lib/entidades'
import { fechaCompleta } from '@/lib/fechas'

const MAX_TITULOS = 3
const enumerar = (titulos) => titulos.length > MAX_TITULOS
  ? `${titulos.slice(0, MAX_TITULOS).join(', ')} y ${titulos.length - MAX_TITULOS} más`
  : titulos.join(', ')

const cuandoFue = ({ dias, fecha }) => {
  if (dias <= 0) return 'Hoy'
  if (dias === 1) return 'Ayer'
  return dias < 30 ? `Hace ${dias} días` : fechaCompleta(fecha)
}
const cuantoFalta = (dias) => dias === 0 ? 'Es hoy' : dias === 1 ? 'Es mañana' : `Faltan ${dias} días`

// Estado del contenido en el inicio del panel (#64): no depende del periodo elegido
export default function ResumenContenido ({ contadores, avisos, proximoEvento, actividad }) {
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

        <Bloque titulo='Avisos'>
          {avisos.length ? (
            <ul className={styles.avisos}>
              {avisos.map((aviso) => (
                <li key={aviso.id}>
                  <span aria-hidden='true'>⚠️</span>
                  <div>
                    <strong>{aviso.texto}</strong>
                    <small>{enumerar(aviso.titulos)}</small>
                    <Link href={aviso.href}>{aviso.enlace} →</Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p>Todo en orden: no hay nada que revisar.</p>}
        </Bloque>

        <Bloque titulo='Próximo evento'>
          {proximoEvento ? (
            <>
              <p><strong>{proximoEvento.titulo}</strong></p>
              <p>{cuantoFalta(proximoEvento.dias)} · {fechaCompleta(proximoEvento.fecha)}</p>
            </>
          ) : (
            <p>No hay eventos próximos. <Link href={rutaEntidad('eventos', 'crear')}>Añadir uno →</Link></p>
          )}
        </Bloque>

        <Bloque titulo='Lo último que has añadido'>
          {actividad.length ? (
            <ul className={styles.actividad}>
              {actividad.map((alta) => (
                <li key={alta.id}>
                  <span>Añadiste {alta.que} <strong>{alta.nombre}</strong></span>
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
