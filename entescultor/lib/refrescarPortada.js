'use server'

import { updateTag } from 'next/cache'
import { ETIQUETA_PORTADA } from './portada'
import { exigirSesion } from './sesionServidor'

// Lo que se guarda en el panel se ve en la portada en la siguiente visita, sin esperar a la caché (#134)
export async function refrescarPortada () {
  await exigirSesion()
  updateTag(ETIQUETA_PORTADA)
}
