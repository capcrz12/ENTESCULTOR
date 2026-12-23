import React, { useState } from 'react'
import panel from '@/styles/panel.module.css'
import styles from '@/styles/portadaPanel.module.css'
import Dialogo from './dialogo'
import { fotoDeListado } from '@/lib/cloudinary'
import { mayuscula, normalizar } from '@/lib/entidades'

// Ventana para elegir la obra que se añade a la portada (#134)
export default function ElegirObra ({ obras, elegir, alCerrar }) {
  const [texto, setTexto] = useState('')
  const busca = normalizar(texto.trim())
  const visibles = obras.filter(({ titulo, serie, material }) => normalizar(`${titulo} ${serie} ${material}`).includes(busca))

  return (
    <Dialogo titulo='Elige una obra' clase={`${styles.ventana} ${styles.elegir}`} alCerrar={alCerrar}>
      <div className={styles.cuerpo}>
        <div className={`${panel.herramientas} ${styles.buscador}`}>
          <input
            type='search'
            placeholder='Buscar por nombre, serie o material'
            aria-label='Buscar obras'
            value={texto}
            onChange={(event) => setTexto(event.target.value)}
          />
        </div>
        <ul className={panel.hilera}>
          {visibles.map((obra) => (
            <li key={obra.id}>
              <button type='button' className={panel.obra} onClick={() => elegir(obra)}>
                <img src={fotoDeListado(obra.fotos[0])} alt='' loading='lazy' />
                <b>{mayuscula(obra.titulo)}</b>
              </button>
            </li>
          ))}
        </ul>
        {!visibles.length && <p role='status'>{obras.length ? 'Ninguna obra coincide.' : 'Todas las obras están ya en la portada.'}</p>}
      </div>
      <div className={styles.acciones}>
        <button type='button' className={panel.botonClaro} onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  )
}
