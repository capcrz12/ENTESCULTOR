'use client'

import Link from 'next/link'
import styles from '@/styles/navigation.module.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars } from '@fortawesome/free-solid-svg-icons'
import { faFacebook } from '@fortawesome/free-brands-svg-icons'
import React, { useState } from 'react'

const links = [
  {
    label: 'Inicio',
    route: '/'
  },
  {
    label: 'Obras',
    route: '/series'
  },
  {
    label: 'Autor',
    route: '/autor'
  },
  {
    label: 'Artículos',
    route: '/articulos'
  },
  {
    label: 'Eventos',
    route: '/eventos'
  },
  {
    label: 'Críticas',
    route: '/criticas'
  }]

export function Navigation () {
  // true = menú desplegado (en móvil). Antes se llamaba `active` y funcionaba al revés
  const [menuAbierto, setMenuAbierto] = useState(false)

  return (
    <header className={styles.header}>
      <nav className={styles.navigation}>
        <FontAwesomeIcon className={styles.hamburguesa} icon={faBars} onClick={() => setMenuAbierto(!menuAbierto)} />
        <ul className={styles.entescultor}>ENTESCULTOR</ul>
        <div className={`${menuAbierto ? styles.navigationLinks : styles.noNavigationLinks}`}>
          <ul className={styles.navigationLatI}>
            {links.slice(0,links.length/2).map(({ label, route }) => (
              <li key={route}>
                <Link href={route} onClick={() => setMenuAbierto(!menuAbierto)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className={styles.navigationLatD}>
            {links.slice(-links.length/2).map(({ label, route }) => (
              <li key={route}>
                <Link href={route} onClick={() => setMenuAbierto(!menuAbierto)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className={`${menuAbierto ? styles.showFooter : styles.div}`}>
        <div className={styles.barra}>
          <div>
            <p>indalecio@entescultor.com</p>
            <p>parainda@hotmail.com</p>
          </div>
          <Link href='https://www.facebook.com/entescultor/' target='_blank' className={styles.facebook}>
            <FontAwesomeIcon icon={faFacebook} />
          </Link>
        </div>
      </div>
    </header>
  )
}
