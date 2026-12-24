'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { enviarMensaje } from '@/services/contacto'
import styles from '@/styles/contacto.module.css'

const EMAIL = 'indalecio@entescultor.com'

// Devuelve los campos con algo mal: { email: 'Escribe un correo válido…' }. El backend lo vuelve a comprobar.
const validar = ({ nombre, email, mensaje }) => ({
  ...(!nombre.trim() && { nombre: 'Escribe tu nombre' }),
  ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && { email: 'Escribe un correo válido, como ana@ejemplo.com' }),
  ...(!mensaje.trim() && { mensaje: 'Escribe tu mensaje' }),
})

// Formulario de contacto (#52). Los campos los guarda el propio navegador: si el envío falla, siguen ahí.
export default function FormularioContacto () {
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [fallo, setFallo] = useState('')
  // El correo de quien ha escrito, cuando el mensaje ya se ha enviado. Vacío si va a escribir otro.
  const [enviadoA, setEnviadoA] = useState(null)
  const formulario = useRef(null)
  const confirmacion = useRef(null)

  // El formulario desaparece al enviar: el foco pasa a la confirmación, para que se lea, y vuelve al escribir otro
  useEffect(() => {
    if (enviadoA) confirmacion.current.focus()
    if (enviadoA === '') formulario.current.elements.nombre.focus()
  }, [enviadoA])

  const enviar = async (event) => {
    event.preventDefault()
    if (enviando) return
    const datos = Object.fromEntries(new FormData(event.currentTarget))
    const malos = validar(datos)
    setErrores(malos)
    setFallo('')
    const [primero] = Object.keys(malos)
    if (primero) {
      formulario.current.elements[primero].focus()
      return
    }

    setEnviando(true)
    try {
      await enviarMensaje(datos)
      setEnviadoA(datos.email.trim())
    } catch (error) {
      // 429: demasiados mensajes seguidos. El aviso del backend dice cuánto hay que esperar.
      setFallo(error.response?.status === 429
        ? `${error.response.data.error}.`
        : 'No se ha podido enviar. Tu mensaje sigue aquí: inténtalo de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  if (enviadoA) {
    return (
      <div className={styles.enviado}>
        <h2 ref={confirmacion} tabIndex={-1}>Mensaje enviado</h2>
        <p>La respuesta te llegará a {enviadoA}.</p>
        <button type='button' className={styles.boton} onClick={() => setEnviadoA('')}>Escribir otro mensaje</button>
      </div>
    )
  }

  const campo = (name, etiqueta, maxLength, { Etiqueta = 'input', ...props } = {}) => (
    <div className={styles.campo}>
      <label htmlFor={name}>{etiqueta}</label>
      <Etiqueta
        id={name}
        name={name}
        maxLength={maxLength}
        aria-invalid={Boolean(errores[name])}
        aria-describedby={errores[name] ? `error-${name}` : undefined}
        onChange={() => errores[name] && setErrores({ ...errores, [name]: undefined })}
        {...props}
      />
      {errores[name] && <p id={`error-${name}`} className={styles.error}>{errores[name]}</p>}
    </div>
  )

  return (
    <form ref={formulario} method='post' className={styles.formulario} noValidate onSubmit={enviar}>
      <div className={styles.dos}>
        {campo('nombre', 'Nombre', 100, { autoComplete: 'name', required: true })}
        {campo('email', 'Correo electrónico', 200, { type: 'email', autoComplete: 'email', required: true })}
      </div>
      {campo('asunto', 'Asunto (opcional)', 150)}
      {campo('mensaje', 'Mensaje', 5000, { Etiqueta: 'textarea', required: true })}

      {/* Trampa para el spam: no se ve, y si llega rellena el backend descarta el mensaje */}
      <div className={styles.trampa} aria-hidden='true'>
        <label htmlFor='web'>No rellenes este campo</label>
        <input id='web' name='web' tabIndex={-1} autoComplete='off' />
      </div>

      <div role='alert'>
        {fallo && <p className={styles.fallo}>{fallo} También puedes escribir a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
      </div>
      <button type='submit' className={styles.boton} aria-disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar mensaje'}</button>
      <p className={styles.nota}>Tus datos se usan solo para responderte. <Link href='/privacidad'>Privacidad</Link></p>
    </form>
  )
}
