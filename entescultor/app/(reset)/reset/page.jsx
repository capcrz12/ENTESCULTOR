'use client'

import React, { use, useEffect, useState } from 'react'
import styles from '@/styles/gestion.module.css'
import PantallaAcceso from '@/components/pantallaAcceso'
import ResetPasswordForm from '@/components/resetPasswordForm'
import { checkToken } from '@/services/login'

const ResetPasswordPage = ({ searchParams }) => {
  // Desde Next 15 searchParams llega como promesa (#85)
  const { token } = use(searchParams)
  const [isValid, setIsValid] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verifyToken = async () => {
      try {
        await checkToken(token)
        setIsValid(true)
      } catch (error) {
        setIsValid(false)
        console.log(error)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      verifyToken()
    } else {
      setLoading(false)
    }
  }, [token])

  if (loading) return <PantallaAcceso><p className={styles.formulario}>Comprobando el enlace…</p></PantallaAcceso>

  if (!isValid) {
    return (
      <PantallaAcceso>
        <div className={styles.formulario}>
          <h1>El enlace ya no es válido</h1>
          <p>Ha caducado o ya se ha usado. Pide uno nuevo desde «He olvidado la contraseña».</p>
          <a href='/gestion/login' className={styles.enlace}>Ir a la página de acceso</a>
        </div>
      </PantallaAcceso>
    )
  }

  return <PantallaAcceso><ResetPasswordForm token={token} /></PantallaAcceso>
}

export default ResetPasswordPage
