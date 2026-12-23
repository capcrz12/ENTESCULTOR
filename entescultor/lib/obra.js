// Lo que comparten la página de una serie y la de una obra (#42)

export const rutaSerie = (serie) => `/series/${encodeURIComponent(serie)}`

// Dirección de una obra. Si aún no tiene slug (scripts/ponerSlugs.js), se usa su id.
export const rutaObra = (serie, { slug, id }) => `${rutaSerie(serie)}/${slug || id}`

// «130 × 35 × 50 cm» (alto × ancho × largo), sin las medidas que falten
export const dimensiones = ({ alto, ancho, largo }) => {
  const medidas = [alto, ancho, largo].filter((m) => m !== null && m !== undefined && m !== '' && Number(m) !== 0)
  return medidas.length ? `${medidas.map((m) => String(m).replace('.', ',')).join(' × ')} cm` : null
}

// Última obra abierta: al volver a la serie, se aparece en ella
export const CLAVE_ULTIMA_OBRA = 'ultimaObra'
