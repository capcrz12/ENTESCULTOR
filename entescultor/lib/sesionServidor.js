import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

// Pregunta al backend si la cookie de sesión es válida (el secreto del JWT solo lo tiene él).
// Devuelve false si no lo es; si el backend falla por otro motivo, lanza el error.
const sesionValida = async (token) => {
  const respuesta = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/login/sesion`, {
    headers: { cookie: `sesion=${token}` },
    cache: 'no-store'
  })
  if (respuesta.status === 401) return false
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al comprobar la sesión`)
  return true
}

// Para las páginas del panel: si no hay sesión válida, al login sin cargar ningún dato (#32).
// Llámala en cada página y no en el layout, que no se vuelve a ejecutar al navegar entre ellas.
// proxy.js ya redirige si no hay cookie; aquí se comprueba que sea válida.
export const exigirSesion = cache(async () => {
  const token = (await cookies()).get('sesion')?.value
  if (!token || !(await sesionValida(token))) {
    redirect(token ? '/gestion/login?caducada=1' : '/gestion/login')
  }
})
