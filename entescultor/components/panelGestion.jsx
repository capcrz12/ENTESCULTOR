'use client'

import styles from '@/styles/gestion.module.css'
import React, { useEffect } from 'react'
import { logout } from '@/services/login'
import { vigilarSesion } from '@/services/sesion'
import Gestion from '@/components/gestion'

// Panel con la sesión ya comprobada en el servidor (#32). Si la sesión caduca mientras está
// abierto (la API responde 401), vuelve al login avisando de que ha caducado.
export default function PanelGestion ({ series, obras, autor, articulos, eventos, criticas }) {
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
    <div className={styles.pagina}>
      <h1>GESTIÓN</h1>
      <div>
        <Gestion
          handleLogout={handleLogout}
          initialSeries={series}
          initialObras={obras}
          initialAutor={autor}
          initialArticulos={articulos}
          initialEventos={eventos}
          initialCriticas={criticas}
        />
      </div>
    </div>
  )
}
