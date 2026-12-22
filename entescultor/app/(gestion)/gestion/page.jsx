import React from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import PanelGestion from '@/components/panelGestion'
import { getAllSeries } from '@/services/series'
import { getAllObras } from '@/services/obras'
import { getAutor } from '@/services/autor'
import { getAllArticulos } from '@/services/articulos'
import { getAllEventos } from '@/services/eventos'
import { getAllCriticas } from '@/services/criticas'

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

export default async function GestionPage () {
  // proxy.js ya redirige si no hay cookie; aquí se comprueba que sea válida
  // antes de cargar ningún dato (#32)
  const token = (await cookies()).get('sesion')?.value
  if (!token || !(await sesionValida(token))) {
    redirect(token ? '/gestion/login?caducada=1' : '/gestion/login')
  }

  const [series, obras, autor, articulos, eventos, criticas] = await Promise.all([
    getAllSeries(),
    getAllObras(),
    getAutor(),
    getAllArticulos(),
    getAllEventos(),
    getAllCriticas()
  ])

  return (
    <PanelGestion
      series={series}
      obras={obras}
      autor={autor}
      articulos={articulos}
      eventos={eventos}
      criticas={criticas} />
  )
}
