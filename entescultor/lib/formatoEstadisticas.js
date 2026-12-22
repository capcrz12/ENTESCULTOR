import { diaSemana, fechaCorta, sumarDias } from './fechas'

// Con siempre: 1284 → «1.284» (en español, por defecto, solo se agrupa desde 10.000)
const formatoNumero = new Intl.NumberFormat('es', { useGrouping: 'always', maximumFractionDigits: 1 })
export const numero = (n) => formatoNumero.format(n)
export const contar = (n, uno, varios) => `${numero(n)} ${n === 1 ? uno : varios}`

// 134 → «2:14 min», 45 → «45 s»
export const duracion = (segundos) => segundos < 60
  ? `${segundos} s`
  : `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')} min`

const FUENTES = {
  directo: 'Directo',
  google: 'Google',
  bing: 'Bing',
  duckduckgo: 'DuckDuckGo',
  yahoo: 'Yahoo',
  facebook: 'Facebook',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  x: 'X (Twitter)',
  linkedin: 'LinkedIn',
  pinterest: 'Pinterest',
  'otras webs': 'Otras webs',
}
export const nombreFuente = (fuente) => FUENTES[fuente] || fuente

const paises = new Intl.DisplayNames(['es'], { type: 'region' })
export const nombrePais = (codigo) => {
  if (codigo === 'desconocido') return 'Desconocido'
  try {
    return paises.of(codigo)
  } catch {
    return codigo
  }
}

export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
const DIAS_PLURAL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos']
export const diaPlural = (indice) => DIAS_PLURAL[indice]

// { google: 41 } → [{ id, nombre, valor }], de más a menos
export const aLista = (mapa, nombrar = (x) => x) =>
  Object.entries(mapa).map(([id, valor]) => ({ id, nombre: nombrar(id), valor })).sort((a, b) => b.valor - a.valor)

// Los días anteriores a que hubiera analítica no son días con cero visitas: se quitan
export const desdePrimerDia = (porDia, primerDia) => primerDia ? porDia.filter(({ fecha }) => fecha >= primerDia) : []

// Media de visitas de cada día de la semana (sumarlas favorecería al día que más veces cae en el periodo)
export const mediaPorDiaSemana = (dias) => {
  const sumas = Array(7).fill(0)
  const veces = Array(7).fill(0)
  for (const { fecha, entradas } of dias) {
    sumas[diaSemana(fecha)] += entradas
    veces[diaSemana(fecha)] += 1
  }
  return sumas.map((suma, i) => veces[i] ? Math.round((suma / veces[i]) * 10) / 10 : 0)
}

// Con más de tres meses, un punto por día no se lee: se suman por semanas, contando desde el final
const MAXIMO_POR_DIAS = 92
export const agrupar = (dias, campo) => {
  if (dias.length <= MAXIMO_POR_DIAS) {
    return { semanal: false, puntos: dias.map((d) => ({ desde: d.fecha, hasta: d.fecha, valor: d[campo] })) }
  }
  const puntos = []
  for (let fin = dias.length; fin > 0; fin -= 7) {
    const semana = dias.slice(Math.max(0, fin - 7), fin)
    puntos.unshift({
      desde: semana[0].fecha,
      hasta: semana[semana.length - 1].fecha,
      valor: semana.reduce((suma, d) => suma + d[campo], 0),
    })
  }
  return { semanal: true, puntos }
}

// Los días que destacan: al menos el doble de la media y no por un par de visitas sueltas
const MAX_PICOS = 3
const VISITAS_MINIMAS_PICO = 8
export const buscarPicos = (dias) => {
  if (dias.length < 5) return []
  const media = dias.reduce((suma, d) => suma + d.entradas, 0) / dias.length
  return dias
    .filter((d) => d.entradas >= VISITAS_MINIMAS_PICO && d.entradas >= media * 2)
    .sort((a, b) => b.entradas - a.entradas)
    .slice(0, MAX_PICOS)
}

// «El 12 nov tuviste 340 visitas, la mayoría desde Facebook»
export const describirPico = ({ fecha, entradas, fuentePrincipal }) => {
  const inicio = `El ${fechaCorta(fecha)} tuviste ${contar(entradas, 'visita', 'visitas')}`
  if (!fuentePrincipal) return inicio
  const cuantas = fuentePrincipal.visitas > entradas / 2 ? 'la mayoría' : 'sobre todo'
  const { nombre } = fuentePrincipal
  if (nombre === 'directo') return `${inicio}, ${cuantas} directas (sin venir de otra web)`
  return `${inicio}, ${cuantas} desde ${nombre === 'otras webs' ? 'otras webs' : nombreFuente(nombre)}`
}

export const PERIODOS = [
  { dias: 7, nombre: '7 días' },
  { dias: 30, nombre: '30 días' },
  { dias: 364, nombre: 'Año' }, // 52 semanas justas
]

// El periodo que acaba hoy y el inmediatamente anterior, con la misma duración
export const calcularPeriodo = (dias, hoy) => {
  const desde = sumarDias(hoy, 1 - dias)
  return {
    actual: { desde, hasta: hoy },
    anterior: { desde: sumarDias(desde, -dias), hasta: sumarDias(desde, -1) },
  }
}

// % de cambio, o null si no se puede comparar: no había datos o la analítica empezó a mitad
export const variacion = (ahora, antes, primerDia, desdeAnterior) =>
  !antes || !primerDia || primerDia > desdeAnterior ? null : Math.round(((ahora - antes) / antes) * 100)
