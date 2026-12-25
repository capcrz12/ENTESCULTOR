import { rutaObra } from './obra'

// Secciones del panel (#34): una por tipo de contenido. Cada una tiene su lista (/gestion/obras) y
// una ficha por elemento (/gestion/obras/<id>), que es la misma para añadir (/gestion/obras/nuevo).
//
// - titulo: el campo que da nombre al elemento.
// - fotos: el campo de las fotos; `images` es una lista y `image` una sola.
// - primeraFoto: qué es la primera de la lista, si no es la portada. notaFotos: una explicación debajo de ellas.
// - campos: los de la ficha, en orden. Tipos: titulo, texto, largo, url, fecha, anio, serie, medidas y casilla.
//   Con `maximo`, un texto largo enseña cuántos caracteres lleva; con `obligatorio`, no se guarda sin rellenarlo.
//   Con `desde`, una fecha no puede ser anterior a la de ese otro campo.
// - nota: una explicación debajo del título de la lista.
export const ENTIDADES = {
  obras: {
    nombre: 'Obras', una: 'obra', la: 'la', nueva: 'Nueva obra', anadida: 'Obra añadida',
    titulo: 'title', fotos: 'images',
    campos: [
      { campo: 'title', etiqueta: 'Nombre', tipo: 'titulo' },
      { campo: 'serieId', etiqueta: 'Serie', tipo: 'serie', ayuda: 'Sin serie, la obra no se ve en la web.' },
      { campo: 'medidas', etiqueta: 'Medidas en centímetros', tipo: 'medidas' },
      { campo: 'material', etiqueta: 'Material', tipo: 'texto' },
      { campo: 'anio', etiqueta: 'Año', tipo: 'anio', ayuda: 'Opcional. Por ejemplo, 1998 o 1997–1998.' },
      { campo: 'descripcion', etiqueta: 'Descripción', tipo: 'largo', maximo: 3000, ayuda: 'Opcional. Qué representa o de dónde nace la idea.' },
    ],
  },
  series: {
    nombre: 'Series', una: 'serie', la: 'la', nueva: 'Nueva serie', anadida: 'Serie añadida',
    titulo: 'name', fotos: 'image',
    campos: [
      { campo: 'name', etiqueta: 'Nombre', tipo: 'titulo' },
      { campo: 'descripcion', etiqueta: 'Descripción', tipo: 'largo', maximo: 3000, ayuda: 'Opcional. De qué trata o qué une a sus obras.' },
    ],
  },
  eventos: {
    nombre: 'Eventos', una: 'evento', la: 'el', nueva: 'Nuevo evento', anadida: 'Evento añadido',
    titulo: 'title', fotos: 'images',
    campos: [
      { campo: 'title', etiqueta: 'Título', tipo: 'titulo' },
      { campo: 'fecha', etiqueta: 'Fecha', tipo: 'fecha' },
      { campo: 'fechaFin', etiqueta: 'Fecha de fin', tipo: 'fecha', desde: 'fecha', ayuda: 'Solo si dura más de un día, como una exposición.' },
      { campo: 'lugar', etiqueta: 'Lugar', tipo: 'texto', ayuda: 'El sitio y el pueblo, sin la sala, para que el mapa lo encuentre. Por ejemplo, Museo Ibáñez, Olula del Río.' },
      { campo: 'horario', etiqueta: 'Horario', tipo: 'texto', ayuda: 'Por ejemplo, A las 20:00.' },
      { campo: 'enTrayectoria', etiqueta: 'Mostrar en la trayectoria', tipo: 'casilla', ayuda: 'Sale en la línea de tiempo del autor, con un enlace a su página.' },
      { campo: 'nota', etiqueta: 'Texto', tipo: 'largo' },
      { campo: 'url', etiqueta: 'Vídeo de YouTube', tipo: 'url', ayuda: 'Pega el enlace del vídeo.' },
      { campo: 'enlace', etiqueta: 'Enlace a la noticia', tipo: 'url' },
    ],
  },
  articulos: {
    nombre: 'Artículos', una: 'artículo', la: 'el', nueva: 'Nuevo artículo', anadida: 'Artículo añadido',
    titulo: 'title', fotos: 'image',
    campos: [
      { campo: 'title', etiqueta: 'Título', tipo: 'titulo' },
      { campo: 'fecha', etiqueta: 'Fecha', tipo: 'fecha' },
      { campo: 'enTrayectoria', etiqueta: 'Mostrar en la trayectoria', tipo: 'casilla', ayuda: 'Sale en la línea de tiempo del autor, con un enlace a su página.' },
      { campo: 'texto', etiqueta: 'Texto', tipo: 'largo' },
      { campo: 'url', etiqueta: 'Enlace al artículo original', tipo: 'url' },
    ],
  },
  criticas: {
    nombre: 'Críticas', una: 'crítica', la: 'la', nueva: 'Nueva crítica', anadida: 'Crítica añadida',
    titulo: 'autor', fotos: 'images',
    campos: [
      { campo: 'autor', etiqueta: 'Quién la firma', tipo: 'titulo' },
      { campo: 'fecha', etiqueta: 'Fecha', tipo: 'texto', ayuda: 'Por ejemplo, 26/02/2015 o solo 1993.' },
      { campo: 'texto', etiqueta: 'Texto', tipo: 'largo' },
    ],
  },
  // Los hitos. En su lista salen también los eventos y artículos marcados con «Mostrar en la trayectoria» (#54)
  trayectoria: {
    nombre: 'Trayectoria', una: 'hito', la: 'el', nueva: 'Nuevo hito', anadida: 'Hito añadido',
    nota: 'Lo que sale en la línea de tiempo de la página del autor. Los eventos y los artículos se añaden desde su ficha, con «Mostrar en la trayectoria».',
    titulo: 'title', fotos: 'image',
    campos: [
      { campo: 'title', etiqueta: 'Título', tipo: 'titulo' },
      { campo: 'anio', etiqueta: 'Año', tipo: 'anio', obligatorio: true, ayuda: 'Por ejemplo, 2005 o 1993–2006.' },
      { campo: 'descripcion', etiqueta: 'Descripción', tipo: 'largo', maximo: 1000, ayuda: 'Opcional. Una o dos frases.' },
    ],
  },
  autor: {
    nombre: 'Autor', una: 'autor', la: 'el',
    fotos: 'images', primeraFoto: 'retrato',
    notaFotos: 'La primera es el retrato. Las demás, del taller, salen junto al texto sobre su trabajo.',
    campos: [
      { campo: 'texto', etiqueta: 'Biografía', tipo: 'largo' },
      { campo: 'tituloTrabajo', etiqueta: 'Título del texto sobre su trabajo', tipo: 'texto' },
      { campo: 'textoTrabajo', etiqueta: 'Texto sobre su trabajo', tipo: 'largo', ayuda: 'Opcional. Sin él, esta parte no sale en la web.' },
    ],
  },
}

export const esEntidad = (entidad) => Object.hasOwn(ENTIDADES, entidad)

export const NUEVO = 'nuevo'
export const rutaEntidad = (entidad, id) => `/gestion/${entidad}${id ? `/${id}` : ''}`

// Página de un evento, un artículo o una crítica (#83). Si aún no tiene slug (scripts/ponerSlugs.js), se usa su id.
export const rutaEntrada = (entidad, { slug, id }) => `/${entidad}/${slug || id}`

// Dónde se ve cada elemento en la web pública. Una obra sin serie no se ve (#42).
export const rutaWeb = (entidad, elemento, serie) => {
  if (entidad === 'obras') return serie ? rutaObra(serie, elemento) : null
  if (entidad === 'series') return `/series/${encodeURIComponent(elemento.name)}`
  if (entidad === 'trayectoria') return '/autor#trayectoria'
  return entidad === 'autor' ? '/autor' : rutaEntrada(entidad, elemento)
}

// Muchos nombres están guardados en minúsculas
export const mayuscula = (texto = '') => texto.charAt(0).toUpperCase() + texto.slice(1)

// Para buscar sin distinguir mayúsculas ni tildes
export const normalizar = (texto = '') => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
