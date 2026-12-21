'use client'

import styles from '@/styles/gestion.module.css'
import React, { useState } from 'react'
import { login, emailRecovery } from '@/services/login'
import LoginForm from '@/components/loginForm'

// Pantalla de identificación del panel (/gestion/login). Al iniciar sesión, el backend deja la
// sesión en una cookie httpOnly (#32) y se entra en /gestion, que la comprueba en el servidor.
export default function Login ({ caducada = false }) {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState(caducada ? 'Tu sesión ha caducado. Vuelve a iniciar sesión' : '')
  const [mensaje, setMensaje] = useState('')

  const handleLogin = async (event) => {
    // Previene por defecto para no hacer un post al action del formulario (no tenemos action),
    // es decir, queremos controlar lo que hace el submit
    event.preventDefault()

    setError('')

    try {
      await login({
        nombreUsuario,
        password
      })

      // Navegación completa: /gestion se vuelve a pedir al servidor, ya con la cookie de sesión
      window.location.assign('/gestion')
    } catch (error) {
      console.error(error)
      setError(error.response && error.response.status === 429
        ? error.response.data.error
        : 'Credenciales incorrectas')
    }
  }

  const handleEmail = async (event) => {
    event.preventDefault()

    setError('')

    try {
      const verifyEmail = await emailRecovery({
        email
      })

      if (verifyEmail != '') {
        setMensaje('Correo enviado con éxito')
        setTimeout(() => {
          setMensaje('')
        }, 4000)
      }

    }
    catch (error) {
      console.error(error)
      setError(error.response && error.response.status === 429
        ? error.response.data.error
        : 'Este correo electrónico no está registrado o ha ocurrido un error')
    }
  }

  return (
    <div className={styles.pagina}>
      <h1>GESTIÓN</h1>
      <div>
        <h2>IDENTIFICACIÓN</h2>
        <LoginForm
          handleLogin={handleLogin}
          handleEmail={handleEmail}
          nombreUsuario={nombreUsuario}
          setNombreUsuario={setNombreUsuario}
          password={password}
          setPassword={setPassword}
          email={email}
          setEmail={setEmail}
          error={error}
          mensaje={mensaje}
        />
      </div>
    </div>
  )
}
