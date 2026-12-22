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

// tarjetas: [nombre, líneas de debajo de la cifra]
const Tarjetas = ({ tarjetas }) => (
  <div className={styles.tarjetas}>
    {tarjetas.map(([nombre, lineas]) => (
      <div key={nombre} className={styles.tarjeta}>
        <span className={styles.tarjetaNombre}>{nombre}</span>
        <span className={`${styles.cifra} ${styles.renglon}`}><Hueco ancho='5.5rem' /></span>
        {Array.from({ length: lineas }, (_, i) => (
          <span key={i} className={`${styles.nota} ${styles.renglon}`}><Hueco ancho={i ? '7rem' : '4rem'} /></span>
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

export function CargaEstadisticas () {
  return (
    <Carga etiqueta='Cargando las estadísticas'>
      <Tarjetas tarjetas={[['Visitas', 2], ['Visitantes', 2], ['Tiempo por visita', 1], ['Páginas por visita', 1], ['Desde el móvil', 1]]} />
      <div className={styles.rejillaBloques}>
        <Bloque titulo='Visitas por día' ancho><Grafica /></Bloque>
        <Bloque titulo='Obras que más interesan' nota='Veces que se han ampliado sus fotos'><Lista conImagen /></Bloque>
        <Bloque titulo='¿De dónde llegan?' nota='Visitas según la web de la que vienen'><Lista /></Bloque>
        <Bloque titulo='Series más visitadas' nota='Veces que se ha abierto su página'><Lista conImagen /></Bloque>
        <Bloque titulo='Obras que menos se amplían' nota={<span className={styles.renglon}><Hueco ancho='80%' /></span>}><Lista conImagen /></Bloque>
        <Bloque titulo='Cuándo te visitan' nota={<span className={styles.renglon}><Hueco ancho='80%' /></span>}><Hueco alto='116px' /><Hueco alto='116px' /></Bloque>
        <Bloque titulo='Países' nota='Aproximados, según las páginas vistas'><Lista filas={3} /></Bloque>
        <Bloque titulo='Qué hacen en la web' ancho><Contadores nombres={['Fotos ampliadas', 'Recorridos iniciados']} /></Bloque>
      </div>
    </Carga>
  )
}

export function CargaDetalleObra () {
  return (
    <Carga etiqueta='Cargando las estadísticas de la obra'>
      <Tarjetas tarjetas={[['Fotos ampliadas', 1], ['Visitas a su serie', 1], ['Tiempo medio en la serie', 1]]} />
      <div className={styles.rejillaBloques}>
        <Bloque titulo='Fotos ampliadas por día' ancho><Grafica /></Bloque>
        <Bloque titulo='¿De dónde llegan a su serie?' nota='Visitas que empiezan en la página de la serie' ancho><Lista filas={3} /></Bloque>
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
        <Bloque titulo='Avisos'><Renglones anchos={['75%', '50%', '40%']} /></Bloque>
        <Bloque titulo='Próximo evento'><Renglones anchos={['45%', '60%']} /></Bloque>
        <Bloque titulo='Lo último que has añadido'><Renglones anchos={['90%', '80%', '85%', '70%', '75%']} /></Bloque>
      </div>
    </Carga>
  )
}

// Una sección del panel: su formulario, que empieza por elegir entre las fotos de lo que hay
export function CargaEntidad () {
  return (
    <Carga etiqueta='Cargando el contenido'>
      <div className={styles.bloque}>
        <Hueco ancho='12rem' alto='1.2rem' />
        <div className={styles.huecoFotos}>
          {Array.from({ length: 6 }, (_, i) => <Hueco key={i} alto='100%' />)}
        </div>
      </div>
    </Carga>
  )
}
