import React from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import portada from '@/styles/portadaPanel.module.css'
import { ENTIDADES, NUEVO, rutaEntidad } from '@/lib/entidades'

export function CabeceraListado ({ entidad }) {
  const { nombre, una, nueva, nota } = ENTIDADES[entidad]
  return (
    <>
      <div className={styles.cabecera}>
        <h1>{nombre}</h1>
        {nueva && <Link href={rutaEntidad(entidad, NUEVO)} className={styles.boton}>Añadir {una}</Link>}
      </div>
      {nota && <p className={styles.explicacion}>{nota}</p>}
    </>
  )
}

// Huecos con la forma de cada pantalla mientras llegan los datos
const Hueco = ({ ancho = '100%', alto = '1em' }) => <span className={styles.hueco} style={{ width: ancho, height: alto }} />
const veces = (n, crear) => Array.from({ length: n }, (_, i) => <React.Fragment key={i}>{crear(i)}</React.Fragment>)
const Carga = ({ children }) => (
  <div role='status' aria-label='Cargando'><div aria-hidden='true'>{children}</div></div>
)

const ANCHOS = ['9rem', '6.5rem', '11rem', '8rem', '7rem', '10rem']

export function CargaListado ({ entidad }) {
  return (
    <Carga>
      {entidad !== 'series' && <div className={styles.herramientas}><Hueco ancho='min(100%, 420px)' alto='46px' /></div>}
      {entidad === 'series' && (
        <div className={styles.series}>
          {veces(8, () => <div className={styles.serie}><span className={styles.hueco} /><b><Hueco ancho='60%' /></b><small><Hueco ancho='30%' /></small></div>)}
        </div>
      )}
      {entidad === 'obras' && veces(2, () => (
        <div className={styles.sala}>
          <header><h2><Hueco ancho='8rem' /></h2></header>
          <div className={styles.hilera}>
            {veces(6, (i) => <div className={styles.huecoObra} style={{ width: ANCHOS[i] }}><span className={styles.hueco} /><b><Hueco ancho='70%' /></b></div>)}
          </div>
        </div>
      ))}
      {!['series', 'obras'].includes(entidad) && veces(2, () => (
        <div className={styles.anio}>
          <h2><Hueco ancho='4rem' /></h2>
          <div>{veces(3, () => <div className={styles.filaListado}><time><Hueco ancho='6rem' /></time><span><b><Hueco ancho='70%' /></b><small><Hueco ancho='90%' /></small></span></div>)}</div>
        </div>
      ))}
    </Carga>
  )
}

export function CargaPortada () {
  return (
    <Carga>
      <div className={portada.cuadros}>
        {veces(10, () => <div className={portada.cuadro}><span className={`${portada.foto} ${styles.hueco}`} /><b><Hueco ancho='60%' /></b></div>)}
      </div>
    </Carga>
  )
}

export function CargaFicha () {
  return (
    <Carga>
      <div className={styles.ficha}>
        <div className={styles.muro} />
        <div className={styles.campos}>
          <Hueco ancho='70%' alto='46px' />
          {veces(3, () => <div><Hueco ancho='7rem' /><div className={styles.huecoCampo}><Hueco alto='46px' /></div></div>)}
        </div>
      </div>
    </Carga>
  )
}
