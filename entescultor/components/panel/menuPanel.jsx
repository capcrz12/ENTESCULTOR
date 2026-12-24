'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from '@/styles/panel.module.css'
import Dialogo from './dialogo'
import { olvidarListados } from './memoriaListados'
import { ENTIDADES, rutaEntidad } from '@/lib/entidades'
import { logout } from '@/services/login'
import { vigilarSesion } from '@/services/sesion'

const INICIO = { href: '/gestion', texto: 'Inicio' }
const PORTADA = { href: '/gestion/portada', texto: 'Portada' }
const [obras, series, eventos, articulos, criticas, trayectoria, autor] = Object.entries(ENTIDADES)
  .map(([entidad, { nombre }]) => ({ href: rutaEntidad(entidad), texto: nombre }))

// Barra de abajo en el móvil: lo que más se usa; el resto, en «Más»
const ABAJO = [
  { ...INICIO, icono: 'M4 20V10l8-6 8 6v10h-5v-6H9v6z' },
  { ...obras, icono: 'M8 20h8l1-5H7zM12 15c-3 0-4-3-4-6a4 4 0 0 1 8 0c0 3-1 6-4 6z' },
  { ...series, icono: 'M4 8h16v12H4zM6 5h12M8 2h8' },
  { ...eventos, icono: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5' },
]
const MAS = [PORTADA, articulos, criticas, trayectoria, autor]

const Icono = ({ trazo }) => <svg viewBox='0 0 24 24' aria-hidden='true'><path d={trazo} /></svg>

// Menú del panel (#34): arriba en escritorio y, en pantallas pequeñas, una barra abajo.
// Si la sesión caduca con el panel abierto (la API responde 401), vuelve al login.
export default function MenuPanel () {
  const ruta = usePathname()
  const [mas, setMas] = useState(false)

  const esActual = ({ href }) => href === INICIO.href
    ? ruta === href || ruta.startsWith('/gestion/estadisticas')
    : ruta === href || ruta.startsWith(`${href}/`)
  const actual = (enlace) => esActual(enlace) ? 'page' : undefined
  // Dentro de una ficha, abajo solo va la barra de guardar
  const enFicha = [obras, series, eventos, articulos, criticas, trayectoria].some(({ href }) => ruta.startsWith(`${href}/`))

  useEffect(() => {
    vigilarSesion(() => window.location.assign('/gestion/login?caducada=1'))
  }, [])

  useEffect(() => setMas(false), [ruta])

  const handleLogout = async () => {
    // Aunque la petición falle se va al login: si la cookie sigue ahí, el proxy lo dirá
    try {
      await logout()
    } catch (error) {
      console.error(error)
    }
    window.location.assign('/gestion/login')
  }

  return (
    <>
      <header className={styles.menu}>
        <Link href={INICIO.href} className={styles.marca} onClick={olvidarListados}>Entescultor</Link>
        <nav aria-label='Panel'>
          {[INICIO, PORTADA, obras, series, eventos, articulos, criticas, trayectoria, autor].map((enlace) => (
            <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace)} onClick={olvidarListados}>{enlace.texto}</Link>
          ))}
        </nav>
        <a href='/' target='_blank' className={styles.fin}>Ver la web</a>
        <button type='button' className={styles.fin} data-salir onClick={handleLogout}>Salir</button>
      </header>

      {!enFicha && (
        <nav className={styles.abajo} aria-label='Secciones'>
          {ABAJO.map(({ icono, ...enlace }) => (
            <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace)} onClick={olvidarListados}>
              <Icono trazo={icono} />{enlace.texto}
            </Link>
          ))}
          <button type='button' aria-haspopup='dialog' aria-current={MAS.some(esActual) ? 'page' : undefined} onClick={() => setMas(true)}>
            <Icono trazo='M4 7h16M4 12h16M4 17h16' />Más
          </button>
        </nav>
      )}

      {mas && (
        <Dialogo titulo='Más secciones' alCerrar={() => setMas(false)}>
          <ul className={styles.masSecciones}>
            {MAS.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  aria-current={actual(enlace)}
                  onClick={() => {
                    olvidarListados()
                    setMas(false)
                  }}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
            <li><a href='/' target='_blank'>Ver la web</a></li>
          </ul>
          <div className={styles.acciones}>
            <button type='button' className={styles.botonClaro} onClick={() => setMas(false)}>Cerrar</button>
          </div>
        </Dialogo>
      )}
    </>
  )
}
