'use client'

import React, { useState } from 'react'
import styles from '@/styles/gestion.module.css'
import { resetPassword } from '@/services/login'

const ResetPasswordForm = ({ token }) => {
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [guardada, setGuardada] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      // Solo se informa del éxito si el backend lo confirma (#24)
      await resetPassword(token, newPassword)
      setGuardada(true)
      setError('')
    } catch (error) {
      setError(error.response && error.response.status === 401
        ? 'El enlace ya no es válido: ha caducado o ya se ha usado. Pide uno nuevo'
        : error.response?.data?.error || 'No se ha podido cambiar la contraseña. Inténtalo de nuevo')
    }
  }

  if (guardada) {
    return (
      <div className={styles.formulario}>
        <h1>Contraseña cambiada</h1>
        <p role='status'>Ya puedes entrar con la nueva.</p>
        <a href='/gestion/login' className={styles.enlace}>Entrar en el panel</a>
      </div>
    )
  }

  return (
    <form className={styles.formulario} onSubmit={handleSubmit}>
      <h1>Nueva contraseña</h1>
      <label>
        Escribe la nueva contraseña
        <input type='password' autoComplete='new-password' value={newPassword} required onChange={(event) => setNewPassword(event.target.value)} />
      </label>
      {error && <p role='alert' className={styles.error}>{error}</p>}
      <button type='submit' className={styles.entrar}>Guardar contraseña</button>
    </form>
  )
}

export default ResetPasswordForm
