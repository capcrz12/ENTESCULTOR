'use client'

import styles from '@/styles/gestion.module.css'
import React, { useState, useEffect } from 'react'
import { login, emailRecovery } from '@/services/login'
import { guardarSesion, borrarSesion, recuperarSesion, vigilarSesion } from '@/services/sesion'
import LoginForm from '@/components/loginForm'
import Gestion from '@/components/gestion'

export default function Login ({series, obras, autor, articulos, eventos, criticas}) {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [usuario, setUsuario] = useState(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  // Recupera la sesión guardada al recargar (si el token no ha caducado)
  // y vigila las respuestas 401 para volver al login cuando la sesión caduque
  useEffect(() => {
    const { usuario, caducada } = recuperarSesion()
    if (usuario) setUsuario(usuario)
    if (caducada) setError('Tu sesión ha caducado. Vuelve a iniciar sesión')

    vigilarSesion(() => {
      setUsuario(null)
      setError('Tu sesión ha caducado. Vuelve a iniciar sesión')
    })
  }, [])

  const handleLogin = async (event) => {
    // Previene por defecto para no hacer un post al action del formulario (no tenemos action),
    // es decir, queremos controlar lo que hace el submit
    event.preventDefault()

    setError('')

    try {
      const usuario = await login({
        nombreUsuario,
        password
      })

      // Guardamos el usuario en el lado del cliente para mantener la sesion iniciada
      // Lo correcto sería hacerlo con cookies en el lado del servidor
      guardarSesion(usuario)
      setUsuario(usuario)
      setNombreUsuario('')
      setPassword('')
    } catch (error) {
      console.error(error)
      setError('Credenciales incorrectas')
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
      setError('Este correo electrónico no está registrado o ha ocurrido un error')
    }
  }

  const handleLogout = () => {
    borrarSesion()
    setUsuario(null)
    setError('')
  }

  return (
    <div className={styles.pagina}>
      <h1>GESTIÓN</h1>
      <div>
        {
          usuario
            ? <Gestion 
              handleLogout={handleLogout} 
              initialSeries={series}
              initialObras={obras} 
              initialAutor={autor} 
              initialArticulos={articulos} 
              initialEventos={eventos} 
              initialCriticas={criticas} 
            />

            : <div>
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
        }
      </div>
    </div>
  )
}
