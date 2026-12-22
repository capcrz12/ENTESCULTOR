import styles from '@/styles/gestion.module.css'
import React, { useState } from 'react'

export default function LoginForm ({ handleLogin, handleEmail, nombreUsuario, setNombreUsuario, password, setPassword, email, setEmail, error, mensaje, enviando = false, limpiar }) {
  const [showRecovery, setShowRecovery] = useState(false)

  const cambiarPantalla = (recuperar) => {
    limpiar()
    setShowRecovery(recuperar)
  }

  const avisos = (
    <>
      {error && <p role='alert' className={styles.error}>{error}</p>}
      {mensaje && <p role='status'>{mensaje}</p>}
    </>
  )

  if (showRecovery) {
    return (
      <form className={styles.formulario} onSubmit={handleEmail}>
        <h1>Recuperar la contraseña</h1>
        <p>Te enviaremos un enlace para poner una nueva.</p>
        <label>
          Correo electrónico
          <input type='email' name='email' autoComplete='email' value={email} required onChange={(event) => setEmail(event.target.value)} />
        </label>
        {avisos}
        <button type='submit' className={styles.entrar} disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar el enlace'}</button>
        <button type='button' className={styles.enlace} onClick={() => cambiarPantalla(false)}>Volver</button>
      </form>
    )
  }

  return (
    <form className={styles.formulario} onSubmit={handleLogin}>
      <h1>Entescultor</h1>
      <label>
        Usuario
        <input
          type='text'
          name='nombreUsuario'
          autoComplete='username'
          autoCapitalize='none'
          value={nombreUsuario}
          required
          onChange={(event) => setNombreUsuario(event.target.value)}
        />
      </label>
      <label>
        Contraseña
        <input type='password' name='password' autoComplete='current-password' value={password} required onChange={(event) => setPassword(event.target.value)} />
      </label>
      {avisos}
      <button type='submit' className={styles.entrar} disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      <button type='button' className={styles.enlace} onClick={() => cambiarPantalla(true)}>He olvidado la contraseña</button>
    </form>
  )
}
