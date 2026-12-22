import React, { useEffect, useRef, useState } from 'react'
import styles from '@/styles/panel.module.css'
import { contar, numero } from '@/lib/formatoEstadisticas'
import { fechaCorta, fechaLarga } from '@/lib/fechas'

const ALTO = 220
const MARGEN = { arriba: 22, derecha: 14, abajo: 26, izquierda: 44 }

// Marcas del eje Y en números redondos y enteros (son recuentos)
const calcularMarcas = (maximo) => {
  const bruto = Math.max(1, maximo / 4)
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  const paso = Math.max(1, [1, 2, 5, 10].map((n) => n * potencia).find((n) => n >= bruto))
  const marcas = [0]
  while (marcas[marcas.length - 1] < maximo || marcas.length < 2) marcas.push(marcas[marcas.length - 1] + paso)
  return marcas
}

const nombrePunto = ({ desde, hasta }) =>
  desde === hasta ? fechaLarga(desde) : `Del ${fechaCorta(desde)} al ${fechaCorta(hasta)}`

// Evolución en el tiempo: una línea, con el valor de cada punto al pasar el ratón, tocar o usar
// las flechas del teclado.
// - puntos: [{ desde, hasta, valor }] (un día o una semana)
// - unidad: ['visita', 'visitas']
// - picos: fechas que se marcan
// - detalles(punto): líneas extra para el recuadro
export default function GraficaDias ({ puntos, unidad, titulo, picos = [], detalles }) {
  const caja = useRef(null)
  const [ancho, setAncho] = useState(0)
  const [elegido, setElegido] = useState(null)

  // Se dibuja con el ancho real, para que los textos y las líneas no se deformen al escalar
  useEffect(() => {
    const observador = new ResizeObserver(([entrada]) => setAncho(Math.floor(entrada.contentRect.width)))
    observador.observe(caja.current)
    return () => observador.disconnect()
  }, [])

  useEffect(() => setElegido(null), [puntos])

  const maximo = Math.max(...puntos.map((p) => p.valor), 0)
  const marcas = calcularMarcas(maximo)
  const techo = marcas[marcas.length - 1]
  const anchoDibujo = Math.max(1, ancho - MARGEN.izquierda - MARGEN.derecha)
  const altoDibujo = ALTO - MARGEN.arriba - MARGEN.abajo
  const base = MARGEN.arriba + altoDibujo
  const x = (i) => MARGEN.izquierda + (puntos.length > 1 ? (i / (puntos.length - 1)) * anchoDibujo : anchoDibujo / 2)
  const y = (valor) => base - (valor / techo) * altoDibujo

  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join('')
  const area = `${linea}L${x(puntos.length - 1).toFixed(1)},${base}L${x(0).toFixed(1)},${base}Z`

  const cuantasFechas = Math.min(puntos.length, ancho < 500 ? 3 : 6)
  const fechas = [...new Set(Array.from({ length: cuantasFechas }, (_, n) =>
    cuantasFechas === 1 ? 0 : Math.round((n / (cuantasFechas - 1)) * (puntos.length - 1))
  ))]

  const indiceMaximo = maximo > 0 ? puntos.findIndex((p) => p.valor === maximo) : -1
  const marcados = puntos.flatMap((p, i) =>
    i === indiceMaximo || picos.some((fecha) => fecha >= p.desde && fecha <= p.hasta) ? [i] : [])

  const elegirCercano = (event) => {
    const dentro = event.clientX - caja.current.getBoundingClientRect().left - MARGEN.izquierda
    const i = Math.round((dentro / anchoDibujo) * (puntos.length - 1))
    setElegido(Math.min(puntos.length - 1, Math.max(0, i)))
  }
  const moverConTeclado = (event) => {
    const destinos = {
      ArrowLeft: (i) => Math.max(0, i - 1),
      ArrowRight: (i) => Math.min(puntos.length - 1, i + 1),
      Home: () => 0,
      End: () => puntos.length - 1,
    }
    if (event.key === 'Escape') return setElegido(null)
    if (!destinos[event.key]) return
    event.preventDefault()
    setElegido((i) => destinos[event.key](i ?? puntos.length - 1))
  }

  const punto = elegido === null ? null : puntos[elegido]

  return (
    <div>
      <div
        ref={caja}
        className={styles.grafica}
        style={{ height: ALTO }}
        tabIndex={0}
        role='group'
        aria-label={`${titulo}. Usa las flechas para recorrer los valores`}
        onPointerMove={elegirCercano}
        onPointerDown={elegirCercano}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setElegido(null)}
        onFocus={() => setElegido((i) => i ?? puntos.length - 1)}
        onBlur={() => setElegido(null)}
        onKeyDown={moverConTeclado}
      >
        {ancho > 0 && (
          <svg width={ancho} height={ALTO} aria-hidden='true'>
            {marcas.map((marca) => (
              <g key={marca}>
                <line
                  x1={MARGEN.izquierda} x2={ancho - MARGEN.derecha} y1={y(marca)} y2={y(marca)}
                  className={marca === 0 ? styles.eje : styles.rejilla}
                />
                <text x={MARGEN.izquierda - 8} y={y(marca)} dy='0.32em' textAnchor='end' className={styles.textoEje}>
                  {numero(marca)}
                </text>
              </g>
            ))}
            {fechas.map((i, n) => (
              <text
                key={i} x={x(i)} y={ALTO - 6} className={styles.textoEje}
                textAnchor={fechas.length === 1 ? 'middle' : n === 0 ? 'start' : n === fechas.length - 1 ? 'end' : 'middle'}
              >
                {fechaCorta(puntos[i].desde)}
              </text>
            ))}
            <path d={area} className={styles.area} />
            <path d={linea} className={styles.linea} />
            {punto && <line x1={x(elegido)} x2={x(elegido)} y1={MARGEN.arriba} y2={base} className={styles.guia} />}
            {marcados.map((i) => <circle key={i} cx={x(i)} cy={y(puntos[i].valor)} r='5' className={styles.punto} />)}
            {indiceMaximo >= 0 && (
              <text
                x={x(indiceMaximo)} y={y(maximo) - 10} className={styles.textoMaximo}
                textAnchor={x(indiceMaximo) < 70 ? 'start' : x(indiceMaximo) > ancho - 40 ? 'end' : 'middle'}
              >
                {numero(maximo)}
              </text>
            )}
            {punto && <circle cx={x(elegido)} cy={y(punto.valor)} r='5' className={styles.punto} />}
          </svg>
        )}
        {punto && (
          <div
            className={styles.recuadro}
            role='status'
            style={x(elegido) < ancho / 2 ? { left: x(elegido) + 12 } : { right: ancho - x(elegido) + 12 }}
          >
            <strong>{contar(punto.valor, ...unidad)}</strong>
            <span>{nombrePunto(punto)}</span>
            {detalles?.(punto).map((texto) => <span key={texto}>{texto}</span>)}
          </div>
        )}
      </div>
      <details className={styles.tabla}>
        <summary>Ver los datos en una tabla</summary>
        <div>
          <table>
            <thead><tr><th>Fecha</th><th>{unidad[1]}</th></tr></thead>
            <tbody>
              {[...puntos].reverse().map((p) => (
                <tr key={p.desde}><td>{nombrePunto(p)}</td><td>{numero(p.valor)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
