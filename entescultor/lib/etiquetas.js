// Etiqueta de cada tipo de contenido en la caché de la web (#51). La web guarda los datos con ella y, al
// guardar en el panel, refrescarWeb la borra. Las series comparten la de las obras porque la API devuelve
// cada obra con los datos de su serie, y al revés: un cambio en una se ve en las páginas de las dos.
export const ETIQUETAS = {
  obras: 'obras',
  series: 'obras',
  eventos: 'eventos',
  articulos: 'articulos',
  criticas: 'criticas',
  trayectoria: 'trayectoria',
  autor: 'autor',
}

// Opciones de fetch para la web: la respuesta se guarda, sin caducar, hasta que refrescarWeb borre su etiqueta
export const enCache = (entidad) => ({ cache: 'force-cache', next: { tags: [ETIQUETAS[entidad]] } })
