'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from '@/styles/panel.module.css'
import AnadirSerieForm from './anadirSerieForm'
import AnadirObraForm from './anadirObraForm'
import AnadirArticuloForm from './anadirArticuloForm'
import AnadirEventoForm from './anadirEventoForm'
import AnadirCriticaForm from './anadirCriticaForm'
import ModificarSerieForm from './modificarSerieForm'
import ModificarObraForm from './modificarObraForm'
import ModificarAutorForm from './ModificarAutorForm'
import ModificarArticuloForm from './modificarArticuloForm'
import ModificarEventoForm from './modificarEventoForm'
import ModificarCriticaForm from './modificarCriticaForm'
import EliminarSerieForm from './eliminarSerieForm'
import EliminarObraForm from './eliminarObraForm'
import EliminarArticuloForm from './eliminarArticuloForm'
import EliminarEventoForm from './eliminarEventoForm'
import EliminarCriticaForm from './eliminarCriticaForm'
import ObrasSinSerieForm from './obrasSinSerieForm'
import { useAviso } from './avisoPanel'
import { ENTIDADES, rutaEntidad } from '@/lib/entidades'

// Formulario de cada sección y acción. Los sustituirá uno por entidad (#36).
const FORMULARIOS = {
  obras: { crear: AnadirObraForm, modificar: ModificarObraForm, eliminar: EliminarObraForm, 'sin-serie': ObrasSinSerieForm },
  series: { crear: AnadirSerieForm, modificar: ModificarSerieForm, eliminar: EliminarSerieForm },
  articulos: { crear: AnadirArticuloForm, modificar: ModificarArticuloForm, eliminar: EliminarArticuloForm },
  eventos: { crear: AnadirEventoForm, modificar: ModificarEventoForm, eliminar: EliminarEventoForm },
  criticas: { crear: AnadirCriticaForm, modificar: ModificarCriticaForm, eliminar: EliminarCriticaForm },
  autor: { modificar: ModificarAutorForm },
}

export default function GestorEntidad ({ entidad, accion, datos }) {
  const router = useRouter()
  const setAviso = useAviso()
  const Formulario = FORMULARIOS[entidad][accion]
  const elementos = datos[entidad]
  // Obras "huérfanas": sin serie no se ven en la web
  const obrasSinSerie = entidad === 'obras' ? elementos.filter((obra) => !obra.serieId) : []

  // Tras guardar con éxito se vuelven a pedir los datos, sin perder lo que haya en el formulario
  const setExito = (mensaje) => {
    setAviso(mensaje)
    if (mensaje && !mensaje.startsWith('Error')) router.refresh()
  }

  if (Array.isArray(elementos) && !elementos.length && accion !== 'crear') {
    return (
      <p>
        No hay {ENTIDADES[entidad].nombre.toLowerCase()} que mostrar.{' '}
        {ENTIDADES[entidad].acciones.includes('crear') && <Link href={rutaEntidad(entidad, 'crear')}>Añadir {ENTIDADES[entidad].singular}</Link>}
      </p>
    )
  }

  return (
    <>
      {obrasSinSerie.length > 0 && accion !== 'sin-serie' && (
        <p className={styles.avisoSeccion}>
          {obrasSinSerie.length === 1 ? 'Hay 1 obra sin serie, que no se ve en la web.' : `Hay ${obrasSinSerie.length} obras sin serie, que no se ven en la web.`}{' '}
          <Link href={rutaEntidad('obras', 'sin-serie')}>Asignar serie</Link>
        </p>
      )}
      <Formulario
        {...datos}
        {...(accion === 'sin-serie' ? { obrasSinSerie } : {})}
        setExito={setExito}
        alTerminar={() => router.push(rutaEntidad(entidad))}
      />
    </>
  )
}
