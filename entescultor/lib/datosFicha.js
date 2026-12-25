import { ENTIDADES } from './entidades'
import { leerFechaEvento } from './fechas'
import { leerPeriodo, textoPeriodo } from './periodo'

// La ficha trabaja con textos, que es lo que hay en los campos (en las casillas, sí o no). Aquí se pasa del elemento que
// guarda el backend al formulario, y del formulario a los cambios que se mandan.
export const MEDIDAS = ['alto', 'ancho', 'largo']

const clavesDe = ({ campo, tipo }) => tipo === 'medidas' ? MEDIDAS : [campo]
// Los números, con coma decimal, que es como se escriben aquí
const texto = (valor) => typeof valor === 'number' ? String(valor).replace('.', ',') : valor || ''

// Las fotos son { url } si ya están guardadas y { url, archivo } si están por subir
export const aFormulario = (entidad, elemento = {}) => {
  const { campos, fotos } = ENTIDADES[entidad]
  const casillas = campos.filter(({ tipo }) => tipo === 'casilla')
  return {
    ...Object.fromEntries(campos.flatMap(clavesDe).map((clave) => [clave, texto(elemento[clave])])),
    ...Object.fromEntries(casillas.map(({ campo }) => [campo, Boolean(elemento[campo])])),
    // El año de una obra o de un hito son dos campos en el backend (#82)
    ...(campos.some(({ tipo }) => tipo === 'anio') && { anio: textoPeriodo(elemento) }),
    fotos: [].concat(elemento[fotos] || []).map((url) => ({ url })),
  }
}

const mismasFotos = (a, b) => a.length === b.length && a.every(({ url }, i) => url === b[i].url)

// Los campos de la ficha que se han tocado; las fotos cuentan como uno más
export const camposCambiados = (entidad, datos, inicial) => {
  const { campos, fotos } = ENTIDADES[entidad]
  const cambiados = campos.filter((campo) => clavesDe(campo).some((clave) => datos[clave] !== inicial[clave]))
  if (mismasFotos(datos.fotos, inicial.fotos)) return cambiados
  const etiqueta = entidad === 'series' ? 'Portada' : fotos === 'image' ? 'Foto' : 'Fotos'
  return [...cambiados, { campo: 'fotos', etiqueta }]
}

const aNumero = (valor) => Number(valor.trim().replace(',', '.'))

// Solo se revisa lo que se ha cambiado: un dato antiguo raro no impide guardar otra cosa
export const validar = (entidad, datos, cambiados, series = [], id) => {
  const errores = {}
  const { titulo, campos } = ENTIDADES[entidad]
  for (const { campo, obligatorio, desde } of campos) {
    if ((obligatorio || campo === titulo) && !datos[campo].trim()) errores[campo] = 'Rellena este campo para poder guardar.'
    // La fecha de fin (#53) se compara con la de inicio, aunque solo se haya cambiado una (backend/fechasEvento.js)
    if (desde && datos[campo]) {
      const inicio = leerFechaEvento(datos[desde])
      if (!inicio) errores[campo] = 'Pon antes el día en que empieza.'
      else if (leerFechaEvento(datos[campo]) < inicio) errores[campo] = 'No puede ser anterior a la fecha en que empieza.'
    }
  }
  for (const { campo, tipo, maximo } of cambiados) {
    if (tipo === 'medidas' && MEDIDAS.some((m) => datos[m].trim() && !(aNumero(datos[m]) > 0))) {
      errores.medidas = 'Las medidas tienen que ser números mayores que cero.'
    }
    const sobran = maximo && datos[campo].trim().length - maximo
    if (sobran > 0) errores[campo] = `El máximo son ${maximo} caracteres: ${sobran === 1 ? 'sobra 1' : `sobran ${sobran}`}.`
    if (tipo === 'anio' && leerPeriodo(datos[campo]).error) errores[campo] = leerPeriodo(datos[campo]).error
    if (tipo === 'url' && datos[campo].trim() && !/^https?:\/\/\S+$/.test(datos[campo].trim())) {
      errores[campo] = 'El enlace tiene que empezar por https://'
    }
  }
  // La página de una serie se busca por su nombre: con dos iguales, solo se vería una
  if (entidad === 'series' && series.some((serie) => serie.id !== id && serie.name === datos.name.trim())) {
    errores.name = 'Ya hay otra serie con ese nombre.'
  }
  return errores
}

// El cuerpo de la petición, con las fotos ya subidas
export const aPeticion = (entidad, datos, cambiados) => {
  const cuerpo = {}
  for (const { campo, tipo } of cambiados) {
    if (campo === 'fotos') {
      const urls = datos.fotos.map(({ url }) => url)
      const { fotos } = ENTIDADES[entidad]
      cuerpo[fotos] = fotos === 'image' ? urls[0] || '' : urls
    } else if (tipo === 'medidas') {
      for (const medida of MEDIDAS) cuerpo[medida] = datos[medida].trim() ? aNumero(datos[medida]) : null
    } else if (tipo === 'anio') Object.assign(cuerpo, leerPeriodo(datos[campo]))
    else if (tipo === 'serie') cuerpo[campo] = datos[campo] || null
    else if (tipo === 'casilla') cuerpo[campo] = datos[campo]
    else cuerpo[campo] = datos[campo].trim()
  }
  return cuerpo
}
