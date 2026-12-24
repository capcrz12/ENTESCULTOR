'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from '@/styles/navigation.module.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebook } from '@fortawesome/free-brands-svg-icons'
import React, { useCallback, useEffect, useRef, useState } from 'react'

const links = [
  { label: 'Inicio', route: '/' },
  { label: 'Obras', route: '/series' },
  { label: 'Autor', route: '/autor' },
  { label: 'Artículos', route: '/articulos' },
  { label: 'Eventos', route: '/eventos' },
  { label: 'Críticas', route: '/criticas' }
]

const ESCRITORIO = '(min-width: 1024px)'
const ENFOCABLES = 'a[href], button:not([disabled])'

// Sección activa: Inicio solo en '/', el resto también en sus subpáginas (Obras en /series/…)
function esActiva (route, pathname) {
  return route === '/' ? pathname === '/' : pathname.startsWith(route)
}

// Destino del botón «Atrás»: de una obra se vuelve a su serie (#42); de una serie, a las series;
// de un evento, artículo o crítica, a su sitio en la lista (#83); del resto, a inicio
function rutaAtras (pathname) {
  if (pathname === '/') return null
  const obra = pathname.match(/^(\/series\/[^/]+)\/[^/]+$/)
  if (obra) return obra[1]
  const entrada = pathname.match(/^(\/(?:eventos|articulos|criticas))\/([^/]+)$/)
  if (entrada) return `${entrada[1]}#${entrada[2]}`
  return pathname.startsWith('/series/') ? '/series' : '/'
}

export function Navigation () {
  const pathname = usePathname() || '/'
  const [menuAbierto, setMenuAbierto] = useState(false)
  const navRef = useRef(null)
  const botonRef = useRef(null)
  const barraRef = useRef(null)
  const atras = rutaAtras(pathname)

  const cerrar = useCallback(() => setMenuAbierto(false), [])

  // Se cierra al cambiar de página (también con el botón «Atrás» del navegador)
  useEffect(() => {
    cerrar()
  }, [pathname, cerrar])

  // Se cierra al pasar a escritorio, donde los enlaces se ven siempre
  useEffect(() => {
    const escritorio = window.matchMedia(ESCRITORIO)
    const alCambiar = (e) => { if (e.matches) cerrar() }
    escritorio.addEventListener('change', alCambiar)
    return () => escritorio.removeEventListener('change', alCambiar)
  }, [cerrar])

  // Escritorio: la barra bajo la sección actual se desliza hasta el enlace nuevo al cambiar de página
  const colocarBarra = useCallback(() => {
    const nav = navRef.current
    const barra = barraRef.current
    if (!nav || !barra) return
    const activo = nav.querySelector(`.${styles.enlaces} a[aria-current]`)
    if (!activo || !window.matchMedia(ESCRITORIO).matches) {
      barra.style.opacity = '0'
      return
    }
    const caja = nav.getBoundingClientRect()
    const enlace = activo.getBoundingClientRect()
    barra.style.setProperty('--x', `${enlace.left - caja.left}px`)
    barra.style.setProperty('--y', `${enlace.bottom - caja.top}px`)
    barra.style.setProperty('--ancho', `${enlace.width}px`)
    barra.style.opacity = '1'
  }, [])

  useEffect(() => {
    colocarBarra()
  }, [pathname, colocarBarra])

  // Al cargar, al cambiar el tamaño o al llegar las fuentes, la barra se recoloca sin animación
  useEffect(() => {
    const barra = barraRef.current
    if (!barra) return
    let frame
    const recolocar = () => {
      barra.dataset.animar = 'false'
      colocarBarra()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => requestAnimationFrame(() => { barra.dataset.animar = 'true' }))
    }
    const observador = new ResizeObserver(recolocar)
    observador.observe(navRef.current)
    navRef.current.querySelectorAll(`.${styles.enlaces} a`).forEach((a) => observador.observe(a))
    return () => {
      observador.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [colocarBarra])

  // Con el menú abierto: sin scroll detrás, Esc para cerrar y el foco atrapado dentro del menú
  useEffect(() => {
    if (!menuAbierto) return

    const html = document.documentElement
    const overflowAnterior = html.style.overflow
    html.style.overflow = 'hidden'

    const alPulsar = (e) => {
      if (e.key === 'Escape') {
        cerrar()
        return
      }
      if (e.key !== 'Tab' || !navRef.current) return

      // Solo cuentan los elementos visibles: el botón ✕ y lo que hay dentro del menú
      const enfocables = [...navRef.current.querySelectorAll(ENFOCABLES)]
        .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')
      if (enfocables.length === 0) return
      const primero = enfocables[0]
      const ultimo = enfocables[enfocables.length - 1]

      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primero.focus()
      }
    }
    document.addEventListener('keydown', alPulsar)

    return () => {
      html.style.overflow = overflowAnterior
      document.removeEventListener('keydown', alPulsar)
      // Al cerrar, el foco vuelve al botón si estaba dentro del menú
      if (navRef.current?.contains(document.activeElement)) botonRef.current?.focus()
    }
  }, [menuAbierto, cerrar])

  // Tocar el menú fuera de un enlace o botón (el fondo, los huecos entre enlaces) también lo cierra
  const alTocarFondo = (e) => {
    if (!e.target.closest('a, button')) cerrar()
  }

  return (
    <header className={`${styles.header} ${menuAbierto ? styles.headerAbierto : ''}`}>
      <nav className={styles.navigation} ref={navRef} aria-label='Principal'>
        {atras && (
          // De una obra a su serie, el scroll lo pone la serie (listaObras.jsx): así la foto vuelve a su sitio (#46)
          <Link href={atras} className={styles.atras} scroll={!atras.startsWith('/series/')}>
            <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.6' aria-hidden='true'>
              <path d='M19 12H5M11 6l-6 6 6 6' />
            </svg>
            <span className={styles.textoAtras}>Atrás</span>
          </Link>
        )}

        <span className={styles.entescultor}>ENTESCULTOR</span>
        <span ref={barraRef} className={styles.barraActiva} data-animar='false' aria-hidden='true' />

        <button
          ref={botonRef}
          type='button'
          className={styles.boton}
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          aria-controls='menu-principal'
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <span className={styles.lineas} aria-hidden='true' />
        </button>

        <div
          id='menu-principal'
          className={`${styles.menu} ${menuAbierto ? styles.abierto : ''}`}
          onClick={alTocarFondo}
        >
          <ul className={styles.enlaces}>
            {links.map(({ label, route }, i) => {
              const activa = esActiva(route, pathname)
              return (
                <li key={route} style={{ '--i': i }}>
                  <Link href={route} onClick={cerrar} aria-current={activa ? 'page' : undefined}>
                    {label}
                    {activa && <span className={styles.punto} aria-hidden='true' />}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className={styles.contacto}>
            <Link href='/contacto' onClick={cerrar} className={styles.contactar} aria-current={pathname === '/contacto' ? 'page' : undefined}>
              Contactar
              {pathname === '/contacto' && <span className={styles.punto} aria-hidden='true' />}
            </Link>
            <Link href='https://www.facebook.com/entescultor/' target='_blank' className={styles.facebook} aria-label='Facebook'>
              <FontAwesomeIcon icon={faFacebook} />
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}
