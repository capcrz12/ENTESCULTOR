'use server'

import { updateTag } from 'next/cache'
import { ETIQUETAS } from './etiquetas'
import { exigirSesion } from './sesionServidor'

// Lo que se guarda en el panel se ve en la web en la siguiente visita, sin esperar a la caché (#134, #51).
// - entidad: el tipo de contenido que ha cambiado ('obras', 'eventos'…)
export async function refrescarWeb (entidad) {
  await exigirSesion()
  if (!Object.hasOwn(ETIQUETAS, entidad)) throw new Error('Tipo de contenido no válido')
  updateTag(ETIQUETAS[entidad])
}
