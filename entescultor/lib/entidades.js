// Secciones del panel (#34): una por tipo de contenido, cada una con su ruta en /gestion
export const ENTIDADES = {
  obras: { nombre: 'Obras', singular: 'obra', acciones: ['modificar', 'crear', 'eliminar'] },
  series: { nombre: 'Series', singular: 'serie', acciones: ['modificar', 'crear', 'eliminar'] },
  articulos: { nombre: 'Artículos', singular: 'artículo', acciones: ['modificar', 'crear', 'eliminar'] },
  eventos: { nombre: 'Eventos', singular: 'evento', acciones: ['modificar', 'crear', 'eliminar'] },
  criticas: { nombre: 'Críticas', singular: 'crítica', acciones: ['modificar', 'crear', 'eliminar'] },
  autor: { nombre: 'Autor', singular: 'autor', acciones: ['modificar'] },
}

export const ACCIONES = { modificar: 'Modificar', crear: 'Añadir', eliminar: 'Eliminar' }

// Sin acción en la URL se modifica: es donde se ve todo lo que hay
export const ACCION_INICIAL = 'modificar'

export const rutaEntidad = (entidad, accion = ACCION_INICIAL) =>
  `/gestion/${entidad}${accion === ACCION_INICIAL ? '' : `?accion=${accion}`}`
