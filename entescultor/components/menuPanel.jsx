'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from '@/styles/panel.module.css'
import { logout } from '@/services/login'
import { vigilarSesion } from '@/services/sesion'

const ENLACES = [
  { href: '/gestion', texto: 'Inicio' },
  { href: '/gestion/contenido', texto: 'Contenido' },
]

// Menú del panel (#64), hasta que el #34 traiga el lateral con una página por tipo de contenido.
// Si la sesión caduca con el panel abierto (la API responde 401), vuelve al login avisando.
export default function MenuPanel () {
  const ruta = usePathname()

  useEffect(() => {
    vigilarSesion(() => window.location.assign('/gestion/login?caducada=1'))
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error(error)
    }
    window.location.assign('/gestion/login')
  }

  return (
    <header className={styles.menu}>
      <span className={styles.marca}>ENTESCULTOR</span>
      <nav className={styles.enlaces} aria-label='Panel'>
        {ENLACES.map(({ href, texto }) => (
          <Link key={href} href={href} className={styles.enlace} aria-current={ruta === href ? 'page' : undefined}>
            {texto}
          </Link>
        ))}
      </nav>
      <button type='button' className={styles.salir} onClick={handleLogout}>Cerrar sesión</button>
    </header>
  )
}
