'use client'

import React, { useState } from 'react'
import panel from '@/styles/panel.module.css'
import styles from '@/styles/portadaPanel.module.css'
import { useAviso } from './avisoPanel'
import ElegirObra from './elegirObra'
import EncuadrePortada from './encuadrePortada'
import dibujo from '@/public/fondos/fondo.jpg'
import { urlCloudinary } from '@/lib/cloudinary'
import { mayuscula } from '@/lib/entidades'
import { refrescarPortada } from '@/lib/refrescarPortada'
import { updateObra } from '@/services/obras'

const mensajeError = (error) => error.response?.data?.error || (error.response ? '' : error.message)

// Sección «Portada» (#134): las obras que salen al entrar en la web, con el trozo que se ve de cada una.
// Cada cambio se guarda al momento.
export default function ObrasPortada ({ iniciales }) {
  const [obras, setObras] = useState(iniciales)
  // Los id, en el orden en que se enseñan: las que se añaden, primero
  const [orden, setOrden] = useState(() => iniciales.filter(({ portada }) => portada).map(({ id }) => id))
  const [eligiendo, setEligiendo] = useState(false)
  const [abierta, setAbierta] = useState(null)
  const avisar = useAviso()

  const enPortada = orden.map((id) => obras.find((obra) => obra.id === id)).filter(({ portada }) => portada)

  // Lanza un error si no se ha podido guardar
  const poner = async ({ id }, portada) => {
    await updateObra(id, { portada })
    setObras((previas) => previas.map((obra) => obra.id === id ? { ...obra, portada } : obra))
    setOrden((previo) => previo.includes(id) ? previo : [id, ...previo])
    // Si falla, la portada se pone al día sola en unos minutos
    await refrescarPortada().catch(console.error)
  }

  const guardar = async (portada) => {
    const nombre = `«${mayuscula(abierta.titulo)}»`
    const { portada: anterior } = abierta
    await poner(abierta, portada)
    setAbierta(null)
    if (portada) avisar(anterior ? 'Encuadre guardado' : `${nombre} ya sale en la portada`)
    else {
      avisar(`${nombre} ya no sale en la portada`, null, () => {
        poner(abierta, anterior)
          .then(() => avisar(`${nombre} vuelve a salir en la portada`))
          .catch((error) => avisar(`No se ha podido deshacer. ${mensajeError(error)}`.trim()))
      })
    }
  }

  return (
    <>
      <div className={panel.cabecera}>
        <h1>Portada</h1>
        <button type='button' className={panel.boton} onClick={() => setEligiendo(true)}>Añadir obra</button>
      </div>
      <p className={styles.intro}>
        Cada vez que alguien entra en la web sale una de estas obras, al azar. Pulsa una para cambiar lo que se ve de ella o quitarla.
      </p>

      <ul className={styles.cuadros}>
        {enPortada.map((obra) => (
          <li key={obra.id}>
            <button type='button' className={styles.cuadro} aria-haspopup='dialog' onClick={() => setAbierta(obra)}>
              <span className={styles.foto}><img src={urlCloudinary(obra.portada.foto, 480, obra.portada.recorte)} alt='' loading='lazy' /></span>
              <b>{mayuscula(obra.titulo)}</b>
              <small>{mayuscula(obra.serie)}</small>
            </button>
          </li>
        ))}
        <li>
          <div className={styles.cuadro}>
            <span className={`${styles.foto} ${styles.dibujo}`}><img src={dibujo.src} alt='' loading='lazy' /></span>
            <b>Dibujo de la web</b>
            <small>No se puede quitar</small>
          </div>
        </li>
      </ul>

      {eligiendo && (
        <ElegirObra
          obras={obras.filter(({ portada }) => !portada)}
          elegir={(obra) => {
            setEligiendo(false)
            setAbierta(obra)
          }}
          alCerrar={() => setEligiendo(false)}
        />
      )}
      {abierta && <EncuadrePortada obra={abierta} guardar={guardar} mensajeError={mensajeError} alCerrar={() => setAbierta(null)} />}
    </>
  )
}
