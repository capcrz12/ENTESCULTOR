import React from 'react'
import styles from '@/styles/portadaPanel.module.css'
import { mayuscula } from '@/lib/entidades'

// La portada de la web en pequeño, con el encuadre que se está eligiendo. La foto se coloca con CSS a
// partir del recorte, así sigue al ratón sin pedir nada a Cloudinary.
// Al pulsarla se elige para colocar la foto en ella; con el teclado están los botones de arriba.
export default function VistaPortada ({ movil = false, activa, alPulsar, titulo, src, medidas, recorte: [x, y, lado] }) {
  return (
    <div className={`${styles.vista} ${movil ? styles.movil : styles.escritorio} ${activa ? styles.activa : ''}`} onClick={alPulsar} role='img' aria-label={`Cómo se verá en ${movil ? 'el móvil' : 'el ordenador'}`}>
      <div className={styles.marco}>
        <div className={styles.recortada}>
          <img src={src} alt='' style={{ '--ancho': medidas.ancho / lado, '--x': x / lado, '--y': y / lado }} />
        </div>
      </div>
      <div className={styles.barra}>ENTESCULTOR</div>
      <div className={styles.texto}>
        <b>Indalecio<br />Pérez Entrena</b>
        <i>Ver las obras</i>
        <small>{mayuscula(titulo)}</small>
      </div>
    </div>
  )
}
