import React from 'react'
import Link from 'next/link'
import Velo from '@/components/velo'
import { NOMBRE, metadatos } from '@/lib/metadatos'
import entradas from '@/styles/entradas.module.css'
import styles from '@/styles/privacidad.module.css'

export const metadata = metadatos({
  titulo: 'Privacidad',
  descripcion: `Qué datos recoge la web de ${NOMBRE}, para qué se usan y cuánto tiempo se guardan.`,
  ruta: '/privacidad',
})

const EMAIL = 'indalecio@entescultor.com'
const Correo = () => <a href={`mailto:${EMAIL}`}>{EMAIL}</a>

const SERVICIOS = [
  { nombre: 'Vercel', uso: 'aloja la web y recibe todas las visitas.', politica: 'https://vercel.com/legal/privacy-notice' },
  { nombre: 'Cloudinary', uso: 'sirve las fotos. Tu navegador se las pide directamente.', politica: 'https://cloudinary.com/privacy' },
  { nombre: 'MongoDB Atlas', uso: 'es la base de datos, donde están los contenidos y las estadísticas.', politica: 'https://www.mongodb.com/legal/privacy/privacy-policy' },
  { nombre: 'YouTube', uso: 'reproduce los vídeos de algunos eventos, en su modo de privacidad mejorada. Tu navegador solo se conecta a YouTube si pulsas un vídeo, y entonces YouTube puede guardar datos en él.', politica: 'https://policies.google.com/privacy?hl=es' },
  { nombre: 'Google Maps', uso: 'enseña el mapa del lugar de algunos eventos. Tu navegador solo se conecta a Google si pulsas «Mostrar el mapa», y entonces Google puede guardar datos en él.', politica: 'https://policies.google.com/privacy?hl=es' },
  { nombre: 'Gmail', uso: 'envía los mensajes del formulario de contacto. Es de Google.', politica: 'https://policies.google.com/privacy?hl=es' },
]

// Privacidad (#116). Cuenta lo que hace la web de verdad: si cambia la analítica (backend/controllers/stats.js),
// el formulario de contacto (#52), los límites de peticiones, las cookies o los servicios externos, hay que cambiar este texto y su fecha.
export default function Privacidad () {
  return (
    <div className={entradas.pagina}>
      <Velo />
      <div className={entradas.hoja}>
        <header className={entradas.ficha}>
          <h1>Privacidad</h1>
          <p className={entradas.lema}>Puedes ver toda la web sin registrarte. No usa cookies de seguimiento ni tiene publicidad.</p>
          <p className={entradas.fecha}>Actualizado el <time dateTime='2026-12-25'>25 de diciembre de 2026</time></p>
        </header>

        <div className={`${entradas.texto} ${styles.texto}`}>
          <h2>Quién es el responsable</h2>
          <p>{NOMBRE}, escultor y titular de esta web. Para cualquier duda sobre tus datos, escribe a <Correo />.</p>

          <h2>Si escribes un mensaje</h2>
          <p>Tu nombre, tu correo y lo que cuentes en el <Link href='/contacto'>formulario de contacto</Link> se usan solo para responderte. El mensaje se manda por correo electrónico a {NOMBRE}: la web no lo guarda en su base de datos, pero sí queda en las cuentas de correo que lo envían y lo reciben. Puedes pedir que se borre cuando quieras.</p>
          <p>Si prefieres escribir directamente un correo, se trata de la misma manera.</p>

          <h2>Cómo se cuentan las visitas</h2>
          <p>La web lleva su propia cuenta de visitas, sin Google Analytics ni servicios parecidos. Sirve para saber qué obras y qué páginas interesan más. De cada visita se anota:</p>
          <ul>
            <li>qué páginas se ven, a qué hora, cuánto tiempo y si se amplía alguna foto;</li>
            <li>desde dónde se llega: Google, Instagram u otra web;</li>
            <li>el país aproximado, el idioma del navegador y si es un móvil, una tableta o un ordenador.</li>
          </ul>
          <p>Todo se guarda sumado por días y por páginas, no persona a persona, y solo lo ve quien gestiona la web. Con esas sumas no se puede saber quién eres, y por eso se conservan sin un plazo fijo.</p>
          <p>Para no contar dos veces a la misma persona en un día, la web calcula un código a partir de tu dirección IP, tu navegador y una clave al azar que cambia cada día. Con ese código se guardan las páginas que has visto ese día. El código y la clave se borran a las 26 horas, así que no se te puede reconocer de un día para otro.</p>

          <h2>Tu dirección IP</h2>
          <p>No se guarda con las estadísticas. Se usa aparte, para frenar los abusos: la web anota cuántos avisos de visita y cuántos mensajes de contacto llegan desde cada dirección IP, y lo borra al cabo de una hora.</p>

          <h2>Cookies</h2>
          <p>La web no pone ninguna cookie a quien la visita, y por eso no verás un aviso para aceptarlas. Tu navegador recuerda la última serie y la última obra que has abierto, para devolverte a ellas al volver atrás. Ese dato no sale de tu navegador y se borra al cerrar la pestaña.</p>
          <p>La única cookie es la que mantiene abierta la sesión de quien gestiona la web. Es imprescindible para entrar y dura un día.</p>

          <h2>Servicios que usa la web</h2>
          <p>Para funcionar, la web depende de estas empresas. Las que se conectan con tu navegador reciben tu dirección IP, como en cualquier página de internet, y pueden tratar datos fuera de la Unión Europea.</p>
          <ul>
            {SERVICIOS.map(({ nombre, uso, politica }) => (
              <li key={nombre}><b>{nombre}</b> {uso} <a href={politica} target='_blank' rel='noreferrer'>Su política de privacidad</a></li>
            ))}
          </ul>

          <h2>Tus derechos</h2>
          <p>Tus mensajes se tratan porque tú los envías, para poder contestarte. Contar las visitas y frenar los abusos se basa en el interés legítimo de saber cómo se usa la web y de mantenerla en marcha. Puedes pedir ver tus datos, corregirlos, borrarlos, limitar su uso u oponerte a él escribiendo a <Correo />. Ten en cuenta que las estadísticas no permiten saber qué visitas son tuyas.</p>
          <p>Si crees que tus datos no se han tratado bien, puedes reclamar ante la <a href='https://www.aepd.es/' target='_blank' rel='noreferrer'>Agencia Española de Protección de Datos</a>.</p>
        </div>
      </div>
    </div>
  )
}
