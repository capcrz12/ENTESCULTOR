'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from '@/styles/panel.module.css'
import { ENTIDADES, rutaEntidad } from '@/lib/entidades'
import { logout } from '@/services/login'
import { vigilarSesion } from '@/services/sesion'

const ENLACES = [
  { href: '/gestion', texto: 'Inicio', tambien: '/gestion/estadisticas' },
  ...Object.entries(ENTIDADES).map(([entidad, { nombre }]) => ({ href: rutaEntidad(entidad), texto: nombre })),
]

// Menú del panel (#34): lateral en escritorio; en pantallas pequeñas, una barra con un botón que
// lo despliega. Si la sesión caduca con el panel abierto (la API responde 401), vuelve al login.
export default function MenuPanel () {
  const ruta = usePathname()
  const [abierto, setAbierto] = useState(false)
  const boton = useRef(null)
  const esActual = ({ href, tambien }) => ruta === href || Boolean(tambien && ruta.startsWith(tambien))

  useEffect(() => {
    vigilarSesion(() => window.location.assign('/gestion/login?caducada=1'))
  }, [])

  useEffect(() => setAbierto(false), [ruta])

  const cerrarConEscape = (event) => {
    if (event.key !== 'Escape' || !abierto) return
    setAbierto(false)
    boton.current.focus()
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error(error)
    }
    window.location.assign('/gestion/login')
  }

  return (
    <header className={styles.menu} onKeyDown={cerrarConEscape}>
      <div className={styles.barra}>
        <span className={styles.marca}>ENTESCULTOR</span>
        <button
          ref={boton}
          type='button'
          className={styles.botonMenu}
          aria-expanded={abierto}
          aria-controls='menu-panel'
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? 'Cerrar' : 'Menú'}
        </button>
      </div>
      <div id='menu-panel' className={`${styles.desplegable} ${abierto ? styles.abierto : ''}`}>
        <nav aria-label='Panel'>
          <ul>
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className={styles.enlace}
                  aria-current={esActual(enlace) ? 'page' : undefined}
                  onClick={() => setAbierto(false)}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type='button' className={styles.enlace} onClick={handleLogout}>Cerrar sesión</button>
      </div>
    </header>
  )
}
