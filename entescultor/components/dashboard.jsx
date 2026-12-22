'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import styles from '@/styles/panel.module.css'
import Bloque from './estadisticas/bloque'
import Columnas from './estadisticas/columnas'
import GraficaDias from './estadisticas/graficaDias'
import ListaBarras from './estadisticas/listaBarras'
import SelectorPeriodo from './estadisticas/selectorPeriodo'
import Tarjeta from './estadisticas/tarjeta'
import { ErrorDatos } from './estadisticas/aviso'
import { CargaDetalle, CargaVisitas } from './estadisticas/skeletons'
import { useDatos } from './estadisticas/useDatos'
import { getRankingObras, getRankingSeries, getResumen } from '@/services/estadisticas'
import { ENTIDADES, NUEVO, rutaEntidad } from '@/lib/entidades'
import { fechaEnMadrid } from '@/lib/fechas'
import {
  DIAS, agrupar, aLista, buscarPicos, calcularPeriodo, contar, describirPico, desdePrimerDia, diaPlural,
  duracion, mediaPorDiaSemana, nombreFuente, nombrePais, numero, variacion,
} from '@/lib/formatoEstadisticas'

const ACCESOS = ['obras', 'eventos', 'articulos']

const cargarTodo = async (dias) => {
  const { actual, anterior } = calcularPeriodo(dias, fechaEnMadrid())
  const [resumen, previo, { series }, { obras }] = await Promise.all([
    getResumen(actual), getResumen(anterior), getRankingSeries(actual), getRankingObras(actual)
  ])
  return { resumen, previo, series, obras }
}

// Inicio del panel (#64). `pendientes` y `children` son lo que depende del contenido, que llega
// hecho del servidor.
export default function Dashboard ({ pendientes, children }) {
  const [dias, setDias] = useState(30)
  const { datos, error, cargando, reintentar } = useDatos(dias, () => cargarTodo(dias))
  const atenuado = cargando && datos ? styles.atenuado : undefined
  const hayVisitas = Boolean(datos?.resumen.primerDia)

  return (
    <>
      <div className={styles.cabecera}>
        <h1>Hola, Indalecio</h1>
        <nav className={styles.accesos} aria-label='Accesos rápidos'>
          {ACCESOS.map((entidad, i) => (
            <Link key={entidad} href={rutaEntidad(entidad, NUEVO)} className={i ? styles.botonClaro : styles.boton}>Añadir {ENTIDADES[entidad].una}</Link>
          ))}
        </nav>
      </div>

      <div className={styles.hoy}>
        <section>
          <div className={styles.cabeceraBloque}>
            <h2>Visitas a tu web</h2>
            <SelectorPeriodo dias={dias} setDias={setDias} />
          </div>
          <div className={atenuado} aria-busy={cargando}>
            {error ? <ErrorDatos error={error} reintentar={reintentar} />
              : !datos ? <CargaVisitas />
                : !hayVisitas ? <SinDatos />
                  : <Visitas {...datos} />}
          </div>
        </section>
        {pendientes}
      </div>

      {!error && (!datos || hayVisitas) && (
        <div className={`${styles.rejillaBloques} ${atenuado || ''}`} aria-busy={cargando}>
          {datos ? <Detalle {...datos} /> : <CargaDetalle />}
        </div>
      )}

      {children}
    </>
  )
}

function SinDatos () {
  return (
    <div className={styles.vacio}>
      <strong>Aún no hay visitas registradas</strong>
      <p>Los datos aparecerán en unos días. Tus propias visitas no cuentan mientras tengas la sesión del panel abierta.</p>
    </div>
  )
}

const parteDe = ({ movil = 0, tablet = 0, escritorio = 0 }) => (n = 0) =>
  `${Math.round((n / (movil + tablet + escritorio || 1)) * 100)} %`

// Las cifras del periodo y su gráfica
function Visitas ({ resumen, previo }) {
  const { primerDia, porDispositivo } = resumen
  const conDatos = desdePrimerDia(resumen.porDia, primerDia)
  const { puntos, semanal } = agrupar(conDatos, 'entradas')
  const picos = buscarPicos(conDatos)
  const porFecha = new Map(conDatos.map((d) => [d.fecha, d]))
  const cambio = (campo) => variacion(resumen[campo], previo[campo], primerDia, previo.desde)
  const parte = parteDe(porDispositivo)
  const titulo = semanal ? 'Visitas por semana' : 'Visitas por día'

  const detallesDia = ({ desde, hasta }) => {
    if (desde !== hasta) return []
    const { visitantes, fuentePrincipal } = porFecha.get(desde)
    return [
      contar(visitantes, 'visitante', 'visitantes'),
      ...(fuentePrincipal ? [`Sobre todo: ${nombreFuente(fuentePrincipal.nombre)}`] : []),
    ]
  }

  return (
    <>
      <div className={styles.cifras}>
        <Tarjeta nombre='visitas' valor={numero(resumen.entradas)} cambio={cambio('entradas')} detalle={contar(resumen.vistas, 'página vista', 'páginas vistas')} />
        <Tarjeta nombre='visitantes' valor={numero(resumen.visitantes)} cambio={cambio('visitantes')} detalle='únicos cada día' />
        <Tarjeta nombre='de media por visita' valor={duracion(resumen.tiempoPorVisita)} cambio={cambio('tiempoPorVisita')} />
        <Tarjeta nombre='páginas por visita' valor={numero(resumen.paginasPorVisita)} cambio={cambio('paginasPorVisita')} />
        <Tarjeta nombre='desde el móvil' valor={parte(porDispositivo.movil)} detalle={`tablet ${parte(porDispositivo.tablet)}, ordenador ${parte(porDispositivo.escritorio)}`} />
      </div>
      <GraficaDias
        puntos={puntos}
        unidad={['visita', 'visitas']}
        titulo={titulo}
        picos={picos.map((pico) => pico.fecha)}
        detalles={detallesDia}
      />
      {picos.length > 0 && (
        <ul className={styles.picos}>
          {picos.map((pico) => <li key={pico.fecha}>{describirPico(pico)}.</li>)}
        </ul>
      )}
      {primerDia > previo.desde && (
        <p className={styles.nota}>La comparación con el periodo anterior aparecerá cuando haya datos suficientes.</p>
      )}
    </>
  )
}

function Detalle ({ resumen, series, obras }) {
  const conDatos = desdePrimerDia(resumen.porDia, resumen.primerDia)
  const picos = buscarPicos(conDatos)

  // Sin los picos: una publicación que funcionó un jueves no hace que los jueves sean el mejor día
  const diasNormales = conDatos.filter(({ fecha }) => !picos.some((pico) => pico.fecha === fecha))
  const porDiaSemana = mediaPorDiaSemana(diasNormales)
  const mejorDia = porDiaSemana.indexOf(Math.max(...porDiaSemana))
  const mejorHora = resumen.porHora.indexOf(Math.max(...resumen.porHora))

  const listaObras = obras.map((obra) => ({
    id: obra.id,
    nombre: obra.title,
    detalle: obra.serie || 'Sin serie',
    imagen: obra.image,
    valor: obra.imagenesAmpliadas,
    href: `/gestion/estadisticas/obras/${obra.id}`,
  }))
  const ampliadas = listaObras.filter((obra) => obra.valor > 0)
  // Las últimas del ranking, sin repetir las que ya salen entre las primeras
  const menosAmpliadas = listaObras.slice(5).reverse()
  const sinAmpliar = listaObras.length - ampliadas.length

  return (
    <>
      <Bloque titulo='Obras que más interesan' nota='Veces que se han ampliado sus fotos'>
        {ampliadas.length
          ? <ListaBarras elementos={ampliadas} verTodo='Ver todas' />
          : <p>Nadie ha ampliado fotos en este periodo.</p>}
      </Bloque>

      <Bloque titulo='De dónde llegan' nota='Visitas según la web de la que vienen'>
        {resumen.entradas
          ? <ListaBarras elementos={aLista(resumen.porFuente, nombreFuente)} porcentaje />
          : <p>No hubo visitas en este periodo.</p>}
        {Object.keys(resumen.porReferrer).length > 0 && (
          <>
            <h3>Webs que enlazan a la tuya</h3>
            {/* Sin enlace a propósito: cualquiera puede inventarse el dominio de origen */}
            <ListaBarras elementos={aLista(resumen.porReferrer)} />
          </>
        )}
      </Bloque>

      <Bloque titulo='Series más visitadas' nota='Veces que se ha abierto su página'>
        <ListaBarras
          elementos={series.map((s) => ({
            id: s.id,
            nombre: s.name,
            imagen: s.image,
            valor: s.vistas,
            detalle: s.tiempoMedio ? `${duracion(s.tiempoMedio)} de media` : null,
          }))}
          verTodo='Ver todas'
        />
      </Bloque>

      {menosAmpliadas.length > 0 && (
        <Bloque
          titulo='Obras que menos se amplían'
          nota={sinAmpliar
            ? `${contar(sinAmpliar, 'obra', 'obras')} sin ninguna foto ampliada: quizá convenga destacarlas o mejorar sus fotos`
            : 'Quizá convenga destacarlas o mejorar sus fotos'}
        >
          <ListaBarras elementos={menosAmpliadas} escala={listaObras[0].valor} verTodo='Ver más' />
        </Bloque>
      )}

      {resumen.vistas > 0 && (
        <Bloque
          titulo='Cuándo te visitan'
          nota={`Los ${diaPlural(mejorDia)} y sobre las ${mejorHora}:00 es cuando más: buen momento para publicar en redes`}
        >
          <Columnas
            titulo={picos.length ? 'Por día de la semana, sin los picos' : 'Por día de la semana'}
            unidad='visitas de media'
            datos={porDiaSemana.map((valor, i) => ({ nombre: DIAS[i], etiqueta: 'LMXJVSD'[i], valor }))}
          />
          <Columnas
            titulo='Por hora'
            unidad='páginas vistas'
            datos={resumen.porHora.map((valor, i) => ({ nombre: `${i}:00`, etiqueta: i % 6 === 0 ? `${i}h` : '', valor }))}
          />
        </Bloque>
      )}

      {resumen.vistas > 0 && (
        <Bloque titulo='Países' nota='Aproximados, según las páginas vistas'>
          <ListaBarras elementos={aLista(resumen.porPais, nombrePais)} porcentaje />
        </Bloque>
      )}

      <Bloque titulo='Qué hacen en la web' ancho>
        <dl className={styles.contadores}>
          <div><dt>Fotos ampliadas</dt><dd>{numero(resumen.eventos.imagen_ampliada || 0)}</dd></div>
          <div><dt>Recorridos iniciados</dt><dd>{numero(resumen.eventos.recorrido_iniciado || 0)}</dd></div>
        </dl>
      </Bloque>
    </>
  )
}
