import React from 'react'
import styles from '@/styles/panel.module.css'
import { MEDIDAS } from '@/lib/datosFicha'
import { mayuscula } from '@/lib/entidades'
import { leerFechaEvento } from '@/lib/fechas'

const FECHA_EXACTA = /^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/

// Un campo de la ficha con su etiqueta, su ayuda y, si no es válido, el error justo debajo.
// - inicial: el valor guardado. Si no es una fecha completa («1993»), se edita como texto.
// - desde: en una fecha, el campo con la de inicio. El calendario no deja elegir días anteriores (#53).
export default function CampoFicha ({ campo, etiqueta, tipo, ayuda, maximo, desde, grande, datos, inicial, error, series, cambiar }) {
  const id = `campo-${campo}`
  const descrito = [error && `${id}-error`, ayuda && `${id}-ayuda`].filter(Boolean).join(' ') || undefined
  const comunes = { id, value: datos[campo], 'aria-invalid': error ? true : undefined, 'aria-describedby': descrito }
  const alCambiar = (event) => cambiar(campo, { [campo]: event.target.value })
  const pie = (
    <>
      {error && <p id={`${id}-error`} className={styles.errorCampo}>{error}</p>}
      {ayuda && (
        <small id={`${id}-ayuda`}>
          {ayuda}
          {maximo && <span className={styles.cuenta}>{datos[campo].trim().length} de {maximo}</span>}
        </small>
      )}
    </>
  )

  if (tipo === 'casilla') {
    return (
      <div className={`${styles.campo} ${styles.casilla}`}>
        <input
          type='checkbox'
          id={id}
          checked={datos[campo]}
          aria-describedby={descrito}
          onChange={(event) => cambiar(campo, { [campo]: event.target.checked })}
        />
        <div><label htmlFor={id}>{etiqueta}</label>{pie}</div>
      </div>
    )
  }

  if (tipo === 'medidas') {
    return (
      <fieldset className={styles.campo} aria-describedby={descrito}>
        <legend>{etiqueta}</legend>
        <div className={styles.medidas}>
          {MEDIDAS.map((medida, i) => (
            <React.Fragment key={medida}>
              {i > 0 && <span aria-hidden='true'>×</span>}
              <label>
                {mayuscula(medida)}
                <input
                  inputMode='decimal'
                  value={datos[medida]}
                  aria-invalid={error ? true : undefined}
                  onChange={(event) => cambiar(campo, { [medida]: event.target.value })}
                />
              </label>
            </React.Fragment>
          ))}
        </div>
        {pie}
      </fieldset>
    )
  }

  let control
  if (tipo === 'titulo') {
    control = (
      <textarea
        {...comunes}
        rows={1}
        required
        // Un nombre no lleva saltos de línea: Intro guarda, como en cualquier campo de una línea
        onChange={(event) => cambiar(campo, { [campo]: event.target.value.replace(/\s*\n\s*/g, ' ') })}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          event.target.form.requestSubmit()
        }}
      />
    )
  } else if (tipo === 'largo') {
    control = <textarea {...comunes} rows={inicial.length > 1500 ? 18 : inicial.length > 300 ? 12 : 5} onChange={alCambiar} />
  } else if (tipo === 'serie') {
    control = (
      <select {...comunes} onChange={alCambiar}>
        <option value=''>Sin serie</option>
        {series.map(({ id, name }) => <option key={id} value={id}>{mayuscula(name)}</option>)}
      </select>
    )
  } else if (tipo === 'fecha' && (!inicial || (FECHA_EXACTA.test(inicial) && leerFechaEvento(inicial)))) {
    control = (
      <input
        {...comunes}
        type='date'
        min={(desde && leerFechaEvento(datos[desde])) || undefined}
        value={leerFechaEvento(datos[campo]) || ''}
        onChange={(event) => cambiar(campo, { [campo]: event.target.value.split('-').reverse().join('/') })}
      />
    )
  } else {
    control = <input {...comunes} {...(tipo === 'url' ? { type: 'url', placeholder: 'https://' } : { type: 'text' })} onChange={alCambiar} />
  }

  return (
    <div className={`${styles.campo} ${tipo === 'titulo' ? styles.campoTitulo : ''} ${grande ? styles.campoGrande : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {control}
      {pie}
    </div>
  )
}
