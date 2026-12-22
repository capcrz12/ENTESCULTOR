'use client'

import React, { useState } from 'react'
import { login, emailRecovery } from '@/services/login'
import LoginForm from '@/components/loginForm'
import PantallaAcceso from '@/components/pantallaAcceso'

// Pantalla de identificación del panel (/gestion/login). Al iniciar sesión, el backend deja la
// sesión en una cookie httpOnly (#32) y se entra en /gestion, que la comprueba en el servidor.
export default function Login ({ caducada = false }) {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState(caducada ? 'Tu sesión ha caducado. Vuelve a iniciar sesión' : '')
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  const handleLogin = async (event) => {
    // Previene por defecto para no hacer un post al action del formulario (no tenemos action),
    // es decir, queremos controlar lo que hace el submit
    event.preventDefault()

    setError('')
    setEnviando(true)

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
        : error.response
          ? 'El usuario o la contraseña no son correctos'
          : 'No se ha podido conectar. Comprueba la conexión e inténtalo de nuevo')
      setEnviando(false)
    }
  }

  const handleEmail = async (event) => {
    event.preventDefault()

    setError('')
    setMensaje('')
    setEnviando(true)

    // El backend responde lo mismo esté o no registrado el email (#108): el aviso también es el mismo
    try {
      await emailRecovery({ email })
      setMensaje('Si el correo está registrado, recibirás un enlace en unos minutos. Revisa también la carpeta de spam')
    } catch (error) {
      console.error(error)
      const { status, data } = error.response || {}
      setError((status === 429 || status === 400) && data?.error
        ? data.error
        : 'No se ha podido enviar la petición. Inténtalo de nuevo')
    } finally {
      setEnviando(false)
    }
  }

  const limpiar = () => {
    setError('')
    setMensaje('')
  }

  return (
    <PantallaAcceso>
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
        enviando={enviando}
        limpiar={limpiar}
      />
    </PantallaAcceso>
  )
}
