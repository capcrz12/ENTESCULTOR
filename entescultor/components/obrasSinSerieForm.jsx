'use client'

import styles from '@/styles/gestion.module.css'
import React, { useState } from 'react'
import { putSerieObra } from '@/services/obras'
import { mensajeError } from '@/services/mensajeError'

export default function ObrasSinSerieForm ({ handleObrasSinSerie, setExito, obrasSinSerie, series }) {
  const [idObra, setIdObra] = useState('')
  const [serieId, setSerieId] = useState('')

  const handleSubmitSerie = async (event) => {
    event.preventDefault()

    try {
      const obraModificar = {
        serieId,
        id: idObra
      }

      await putSerieObra(obraModificar)
      setExito('Modificado con éxito')
      setTimeout(() => {
        setExito('')
      }, 4000)
    
    } catch (error) {
      setExito(`Error: ${mensajeError(error)}`)
      setTimeout(() => {
        setExito('')
      }, 8000)
      console.error(error)
    }
  }

  return (
    <div className={styles.formulario}>
      <button className={styles.cerrar} onClick={handleObrasSinSerie}>Cerrar</button>
      <h1 className={styles.error}>OBRAS SIN SERIE</h1>
      <form>
        {
          obrasSinSerie.length !== 0 ?
            <div>
              <label className={styles.title}>Estas obras no pertenecen a ninguna serie, seleccione la que desee y asígnele una serie:</label>
              <label className={styles.selector}>
                {obrasSinSerie.map(obra => (
                  <label className={styles.serie} key={obra.id}>
                    <article>
                      <div className={styles.obra} >
                        <img alt='No disponible' src={obra.images?.[0]} className={styles.image} />
                        <h2 className={styles.texto}>{obra.title}</h2>
                      </div>
                    </article>
                    <input
                      type='radio'
                      name='idObra'
                      value={obra.id}
                      required
                      onChange={(event) => setIdObra(event.target.value)}
                    />
                  </label>
                ))}
              </label>
            </div>
            : 'No quedan obras sin serie'
        }
      </form>      
      {
        idObra !== '' ?
          <div>
            <form onSubmit={handleSubmitSerie}>
              <label>Asignarle una serie a la obra seleccionada:</label>
              <select
                name='serieId'
                value={serieId}
                required
                onChange={(event) => setSerieId(event.target.value)}>
                <option value='' disabled>{'Seleccione una serie'}</option>
                {series.map(serie => (
                  <option key={serie.id} value={serie.id}>
                    {serie.name}
                  </option>
                ))}
              </select>
              <button type='submit'>ASIGNAR SERIE</button>
            </form>
          </div>
          : ''
      }
      
    </div>
  )
}
