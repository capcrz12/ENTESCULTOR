import React from 'react'
import styles from '@/styles/panel.module.css'
import Bloque from './bloque'

/*
 * Pantallas de carga del panel (#64). Usan los mismos bloques y clases que la página real, así
 * que los datos aparecen en el sitio de su skeleton. Los textos fijos se ven ya de verdad.
 */
const Hueco = ({ ancho = '100%', alto = '0.8em', className = '' }) => (
  <span className={`${styles.hueco} ${className}`} style={{ width: ancho, height: alto }} />
)

// Avisa una sola vez a los lectores de pantalla y les oculta los huecos
const Carga = ({ etiqueta, children }) => (
  <div role='status' aria-label={etiqueta}>
    <div aria-hidden='true'>{children}</div>
  </div>
)

// cifras: [nombre, líneas de debajo]
const Cifras = ({ cifras }) => (
  <div className={styles.cifras}>
    {cifras.map(([nombre, lineas]) => (
      <div key={nombre} className={styles.cifra}>
        <strong className={styles.renglon}><Hueco ancho='5.5rem' /></strong>
        <span>{nombre}</span>
        {Array.from({ length: lineas }, (_, i) => (
          <small key={i} className={styles.renglon}><Hueco ancho={i ? '7rem' : '6rem'} /></small>
        ))}
      </div>
    ))}
  </div>
)

const ANCHOS = ['100%', '72%', '55%', '38%', '24%']
const Lista = ({ filas = 5, conImagen = false }) => (
  <ul className={styles.lista}>
    {ANCHOS.slice(0, filas).map((ancho, i) => (
      <li key={ancho}>
        {conImagen && <Hueco className={styles.miniatura} ancho='40px' alto='40px' />}
        <div className={styles.fila}>
          <span className={styles.renglon}><Hueco ancho={`${9 - i}rem`} /></span>
          <span className={styles.renglon}><Hueco ancho='2.5rem' /></span>
          <span className={styles.pista}><Hueco ancho={ancho} alto='6px' /></span>
        </div>
      </li>
    ))}
  </ul>
)

// El mismo alto que la gráfica (220px) y su enlace «Ver los datos en una tabla»
const Grafica = () => (
  <div>
    <Hueco alto='220px' />
    <span className={styles.huecoTabla}><Hueco ancho='11rem' /></span>
  </div>
)

const Contadores = ({ nombres }) => (
  <div className={styles.contadores}>
    {nombres.map((nombre) => (
      <div key={nombre}><small>{nombre}</small><span className={`${styles.numero} ${styles.renglon}`}><Hueco ancho='2rem' /></span></div>
    ))}
  </div>
)

export function CargaVisitas () {
  return (
    <Carga etiqueta='Cargando las visitas'>
      <Cifras cifras={[['visitas', 2], ['visitantes', 2], ['de media por visita', 1], ['páginas por visita', 1], ['desde el móvil', 1]]} />
      <Grafica />
    </Carga>
  )
}

// Va dentro de la rejilla de bloques: por eso no lleva un contenedor propio
export function CargaDetalle () {
  const renglon = <span className={styles.renglon}><Hueco ancho='80%' /></span>
  return (
    <>
      <Bloque titulo='Obras que más interesan' nota='Veces que se han ampliado sus fotos'><Lista conImagen /></Bloque>
      <Bloque titulo='De dónde llegan' nota='Visitas según la web de la que vienen'><Lista /></Bloque>
      <Bloque titulo='Series más visitadas' nota='Veces que se ha abierto su página'><Lista conImagen /></Bloque>
      <Bloque titulo='Obras que menos se amplían' nota={renglon}><Lista conImagen /></Bloque>
      <Bloque titulo='Cuándo te visitan' nota={renglon}><Hueco alto='116px' /><Hueco alto='116px' /></Bloque>
      <Bloque titulo='Países' nota='Aproximados, según las páginas vistas'><Lista filas={3} /></Bloque>
      <Bloque titulo='Qué hacen en la web' ancho><Contadores nombres={['Fotos ampliadas', 'Recorridos iniciados']} /></Bloque>
    </>
  )
}

export function CargaDetalleObra () {
  return (
    <Carga etiqueta='Cargando las estadísticas de la obra'>
      <Cifras cifras={[['fotos ampliadas', 1], ['visitas a su serie', 1], ['de media en la serie', 1]]} />
      <div className={styles.rejillaBloques}>
        <Bloque titulo='Fotos ampliadas por día' ancho><Grafica /></Bloque>
        <Bloque titulo='De dónde llegan a su serie' nota='Visitas que empiezan en la página de la serie' ancho><Lista filas={3} /></Bloque>
      </div>
    </Carga>
  )
}

const Renglones = ({ anchos }) => (
  <div>{anchos.map((ancho) => <span key={ancho} className={styles.renglon}><Hueco ancho={ancho} /></span>)}</div>
)

export function CargaContenido () {
  return (
    <Carga etiqueta='Cargando el resumen del contenido'>
      <h2 className={styles.seccion}>Tu contenido</h2>
      <div className={styles.rejillaBloques}>
        <Bloque titulo='En la web'>
          <Contadores nombres={['Obras', 'Series', 'Artículos', 'Eventos', 'Críticas']} />
        </Bloque>
        <Bloque titulo='Próximo evento'><Renglones anchos={['45%', '60%']} /></Bloque>
        <Bloque titulo='Lo último que has añadido'><Renglones anchos={['90%', '80%', '85%', '70%', '75%']} /></Bloque>
      </div>
    </Carga>
  )
}

export function CargaPendientes () {
  return (
    <section className={styles.pendientes}>
      <h2>Por completar</h2>
      <Carga etiqueta='Cargando lo que falta por completar'>
        <ul>
          {['45%', '30%', '55%'].map((ancho) => <li key={ancho}><Renglones anchos={[ancho, '80%']} /></li>)}
        </ul>
      </Carga>
    </section>
  )
}
