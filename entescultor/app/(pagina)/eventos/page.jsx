import React from 'react'
import ListaEntradas from '@/components/entradas/listaEntradas'
import { metadatos } from '@/lib/metadatos'

// Un evento deja de estar en «Próximos» porque pasa el tiempo, no porque cambien los datos (#53): la página
// se rehace una vez al día. Los datos siguen en la caché hasta que el panel llama a refrescarWeb.
export const revalidate = 86400

export const metadata = metadatos({
  titulo: 'Eventos',
  descripcion: 'Exposiciones, presentaciones y otros actos del escultor Indalecio Pérez Entrena, con fotos y vídeos.',
  ruta: '/eventos',
})

export default function Eventos () {
  return <ListaEntradas seccion='eventos' />
}
