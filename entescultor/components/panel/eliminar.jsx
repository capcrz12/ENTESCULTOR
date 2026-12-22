import React, { useState } from 'react'
import styles from '@/styles/panel.module.css'
import Dialogo from './dialogo'
import { ENTIDADES, mayuscula } from '@/lib/entidades'

// Confirmación para eliminar. Si es una serie con obras, hay que decidir qué pasa con ellas (#38).
// - eliminar(conSusObras): devuelve una promesa; si falla, el error se lee aquí mismo
export default function Eliminar ({ entidad, nombre, obras = 0, otrasSeries = [], eliminar, alCerrar }) {
  const { una, la } = ENTIDADES[entidad]
  const puedeMover = otrasSeries.length > 0
  const [mover, setMover] = useState(puedeMover)
  const [destino, setDestino] = useState(otrasSeries[0]?.id)
  const [eliminando, setEliminando] = useState(false)
  const [error, setError] = useState('')

  const confirmar = async () => {
    setEliminando(true)
    setError('')
    try {
      await eliminar(!obras ? undefined : mover ? { moverA: destino } : { obras: 'eliminar' })
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.error || 'No se ha podido eliminar. Comprueba la conexión e inténtalo de nuevo.')
      setEliminando(false)
    }
  }

  return (
    <Dialogo titulo={`¿Eliminar ${la} ${una} «${mayuscula(nombre)}»?`} alCerrar={() => !eliminando && alCerrar()}>
      {obras > 0 ? (
        <>
          <p>Tiene {obras === 1 ? '1 obra' : `${obras} obras`}. ¿Qué hacemos con {obras === 1 ? 'ella' : 'ellas'}?</p>
          {puedeMover && (
            <div className={styles.opcion}>
              <input type='radio' name='destino' id='mover' checked={mover} onChange={() => setMover(true)} />
              <div>
                <label htmlFor='mover'>{obras === 1 ? 'Moverla' : 'Moverlas'} a otra serie</label>
                <select
                  aria-label='Serie de destino'
                  value={destino}
                  onChange={(event) => {
                    setDestino(event.target.value)
                    setMover(true)
                  }}
                >
                  {otrasSeries.map(({ id, name }) => <option key={id} value={id}>{mayuscula(name)}</option>)}
                </select>
              </div>
            </div>
          )}
          <div className={styles.opcion}>
            <input type='radio' name='destino' id='eliminar-obras' checked={!mover} onChange={() => setMover(false)} />
            <div><label htmlFor='eliminar-obras'>{obras === 1 ? 'Eliminarla' : 'Eliminarlas'} también, con sus fotos. No se puede deshacer</label></div>
          </div>
        </>
      ) : <p>Se quitará de la web{entidad === 'series' ? '' : ' junto con sus fotos'}. No se puede deshacer.</p>}
      {error && <p role='alert' className={styles.errorCampo}>{error}</p>}
      <div className={styles.acciones}>
        <button type='button' className={styles.botonClaro} disabled={eliminando} onClick={alCerrar}>Cancelar</button>
        <button type='button' className={styles.botonRojo} disabled={eliminando} onClick={confirmar}>{eliminando ? 'Eliminando…' : 'Eliminar'}</button>
      </div>
    </Dialogo>
  )
}
