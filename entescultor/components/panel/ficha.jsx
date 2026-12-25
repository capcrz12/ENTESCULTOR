'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from '@/styles/panel.module.css'
import { useAviso } from './avisoPanel'
import CampoFicha from './campoFicha'
import Dialogo from './dialogo'
import Eliminar from './eliminar'
import FotosFicha from './fotosFicha'
import PiezaObra from './piezaObra'
import PortadaSerie from './portadaSerie'
import { useSalida } from './useSalida'
import { aFormulario, aPeticion, camposCambiados, validar } from '@/lib/datosFicha'
import { ENTIDADES, NUEVO, mayuscula, rutaEntidad, rutaWeb } from '@/lib/entidades'
import { createArticulo, deleteArticulo, updateArticulo } from '@/services/articulos'
import { updateAutor } from '@/services/autor'
import { createCritica, deleteCritica, updateCritica } from '@/services/criticas'
import { createEvento, deleteEvento, updateEvento } from '@/services/eventos'
import { createObra, deleteObra, updateObra } from '@/services/obras'
import { createSerie, deleteSerie, updateSerie } from '@/services/series'
import { createHito, deleteHito, updateHito } from '@/services/trayectoria'
import { uploadToCloudinary } from '@/services/uploadToCloudinary'
import { refrescarWeb } from '@/lib/refrescarWeb'

const API = {
  obras: { crear: createObra, modificar: updateObra, eliminar: deleteObra },
  series: { crear: createSerie, modificar: updateSerie, eliminar: deleteSerie },
  eventos: { crear: createEvento, modificar: updateEvento, eliminar: deleteEvento },
  articulos: { crear: createArticulo, modificar: updateArticulo, eliminar: deleteArticulo },
  criticas: { crear: createCritica, modificar: updateCritica, eliminar: deleteCritica },
  trayectoria: { crear: createHito, modificar: updateHito, eliminar: deleteHito },
  autor: { modificar: updateAutor },
}

const enumerar = (textos) => textos.length < 2 ? textos.join('') : `${textos.slice(0, -1).join(', ')} y ${textos.at(-1)}`
const nombreCampo = ({ etiqueta, tipo }) => tipo === 'medidas' ? 'medidas' : etiqueta.charAt(0).toLowerCase() + etiqueta.slice(1)

// Avisa a la web de que ha cambiado este tipo de contenido (#51). Si falla, lo guardado está a salvo, pero la
// web seguiría enseñando lo de antes: devuelve el texto que hay que añadir al aviso.
const alCambiar = (entidad) => refrescarWeb(entidad).then(() => '', (error) => {
  console.error(error)
  return '. La web todavía enseña lo anterior: guarda otro cambio para actualizarla'
})

// Ficha de un elemento del panel (#36): se ve y se modifica todo en la misma pantalla y se guarda
// de una vez. Sin `elemento` sirve para añadir uno nuevo.
// - series: [{ id, name }] para elegir la de una obra, mover las de una serie o no repetir nombre
export default function Ficha ({ entidad, elemento, series = [], serieInicial, anterior, siguiente }) {
  const { campos, titulo, nombre, una, la, nueva, anadida, primeraFoto, notaFotos } = ENTIDADES[entidad]
  const router = useRouter()
  const avisar = useAviso()
  const formulario = useRef(null)
  const esNuevo = !elemento

  const [inicial, setInicial] = useState(() => aFormulario(entidad, elemento))
  const [datos, setDatos] = useState(() => {
    const conSerie = esNuevo && series.some(({ id }) => id === serieInicial)
    return conSerie ? { ...inicial, serieId: serieInicial } : inicial
  })
  const [errores, setErrores] = useState({})
  const [fallo, setFallo] = useState('')
  // Lo que se está haciendo al guardar («Subiendo foto 2 de 5…»), o ''
  const [progreso, setProgreso] = useState('')
  // La foto que se está subiendo: { url, parte, total }, con lo que lleva esa y lo que llevan todas
  const [subida, setSubida] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  const cambiados = camposCambiados(entidad, datos, inicial)
  // La serie que viene elegida al añadir una obra desde ella no es algo que se pueda perder
  const sucio = cambiados.some(({ campo }) => !(esNuevo && campo === 'serieId'))
  const { pendiente, quedarse, navegar } = useSalida(sucio)

  // Al volver con Atrás, Next enseña primero los datos que tenía y luego los actuales
  useEffect(() => {
    if (!elemento || sucio || progreso) return
    const actual = aFormulario(entidad, elemento)
    setInicial(actual)
    setDatos(actual)
  }, [elemento])

  const cambiar = (campo, valores) => {
    setDatos((previos) => ({ ...previos, ...valores }))
    setErrores((previos) => ({ ...previos, [campo]: undefined }))
    setFallo('')
  }

  // Devuelve si se ha guardado. `despues` sustituye a lo que se hace normalmente al terminar.
  const guardar = async (despues) => {
    const malos = validar(entidad, datos, cambiados, series, elemento?.id)
    setErrores(malos)
    if (Object.keys(malos).length) {
      // Cuando ya se ha pintado el error
      setTimeout(() => formulario.current?.querySelector('[aria-invalid="true"]')?.focus())
      return
    }

    setFallo('')
    setProgreso('Guardando…')
    try {
      // Las fotos nuevas, de una en una. Las que ya han subido se recuerdan: si falla otra o la
      // petición, al reintentar no se vuelven a subir.
      const fotos = [...datos.fotos]
      const porSubir = fotos.filter(({ archivo }) => archivo).length
      let subidas = 0
      for (const [i, { archivo }] of fotos.entries()) {
        if (!archivo) continue
        const { url } = fotos[i]
        const anteriores = subidas++
        const avanzar = (parte) => setSubida({ url, parte, total: (anteriores + parte) / porSubir })
        avanzar(0)
        setProgreso(porSubir > 1 ? `Subiendo foto ${subidas} de ${porSubir}…` : 'Subiendo la foto…')
        fotos[i] = { url: await uploadToCloudinary(archivo, entidad, avanzar) }
        setDatos((previos) => ({ ...previos, fotos: [...fotos] }))
      }
      setSubida(null)
      setProgreso('Guardando…')

      const cuerpo = aPeticion(entidad, { ...datos, fotos }, cambiados)
      const guardado = esNuevo
        ? await API[entidad].crear({ images: [], ...cuerpo })
        : await API[entidad].modificar(elemento.id, cuerpo)

      const pega = await alCambiar(entidad)
      const serie = series.find(({ id }) => id === guardado.serieId)?.name
      avisar((esNuevo ? anadida : 'Cambios guardados') + pega, rutaWeb(entidad, guardado, serie))

      // También para que, al volver con Atrás a la lista o a esta ficha, se vea lo guardado
      router.refresh()
      if (despues) despues()
      else if (esNuevo) {
        navegar(() => {
          router.replace(rutaEntidad(entidad, guardado.id))
          router.refresh()
        })
      } else {
        const nuevos = aFormulario(entidad, guardado)
        setInicial(nuevos)
        setDatos(nuevos)
        setProgreso('')
      }
    } catch (error) {
      console.error(error)
      setSubida(null)
      setProgreso('')
      setFallo(`No se ha podido guardar. ${error.response?.data?.error || (error.response ? '' : error.message)}`.trim())
    }
  }

  const alGuardar = (event) => {
    event.preventDefault()
    if (!progreso && (esNuevo || sucio)) guardar()
  }

  const descartar = () => {
    if (esNuevo) {
      const destino = serieInicial ? rutaEntidad('series', serieInicial) : rutaEntidad(entidad)
      navegar(() => router.push(destino))
      return
    }
    setDatos(inicial)
    setErrores({})
    setFallo('')
  }

  const eliminar = async (conSusObras) => {
    await API[entidad].eliminar(elemento.id, conSusObras)
    const pega = await alCambiar(entidad)
    avisar(`«${mayuscula(inicial[titulo])}» se ha eliminado${pega}`)
    navegar(() => {
      router.replace(rutaEntidad(entidad))
      router.refresh()
    })
  }

  const web = elemento && rutaWeb(entidad, elemento, series.find(({ id }) => id === elemento.serieId)?.name)
  const vecino = (id, texto) => id && <Link href={rutaEntidad(entidad, id)} className={styles.enlace}>{texto}</Link>

  return (
    <>
      {entidad !== 'autor' && (
        <>
          <div className={styles.miga}>
            <Link href={rutaEntidad(entidad)} className={styles.enlace}>Volver a {nombre.toLowerCase()}</Link>
            <div>{vecino(anterior, 'Anterior')}{vecino(siguiente, 'Siguiente')}</div>
          </div>
          <h1 className={esNuevo ? styles.tituloFicha : styles.oculto}>{esNuevo ? nueva : `Modificar ${una}: ${inicial[titulo]}`}</h1>
        </>
      )}

      <div className={styles.ficha}>
        <fieldset disabled={Boolean(progreso)}>
          {entidad === 'series' ? (
            <PortadaSerie
              fotos={datos.fotos}
              guardada={inicial.fotos[0]?.url}
              obras={elemento?.obras || []}
              cambiar={(fotos) => cambiar('fotos', { fotos })}
            />
          ) : (
            <FotosFicha
              fotos={datos.fotos}
              subida={subida}
              cambiar={(fotos) => cambiar('fotos', { fotos })}
              unica={ENTIDADES[entidad].fotos === 'image'}
              primera={primeraFoto}
              nota={notaFotos}
            />
          )}
        </fieldset>

        <div>
          <form id='ficha' ref={formulario} noValidate onSubmit={alGuardar}>
            <fieldset className={styles.campos} disabled={Boolean(progreso)}>
              {campos.map((campo) => (
                <CampoFicha
                  key={campo.campo}
                  {...campo}
                  grande={['obras', 'series'].includes(entidad)}
                  datos={datos}
                  inicial={inicial[campo.campo] ?? ''}
                  error={errores[campo.campo]}
                  series={series}
                  cambiar={cambiar}
                />
              ))}
            </fieldset>
          </form>

          {!esNuevo && (
            <div className={styles.pieFicha}>
              {web && <a href={web} target='_blank' rel='noreferrer' className={styles.enlace}>Ver en la web</a>}
              {entidad === 'obras' && <Link href={`/gestion/estadisticas/obras/${elemento.id}`} className={styles.enlace}>Ver sus visitas</Link>}
              {entidad !== 'autor' && <button type='button' className={`${styles.enlace} ${styles.peligro}`} disabled={Boolean(progreso)} onClick={() => setEliminando(true)}>Eliminar {una}</button>}
            </div>
          )}

          {entidad === 'series' && !esNuevo && (
            <section className={styles.piezas}>
              <div className={styles.cabecera}>
                <h2>Obras de la serie</h2>
                <Link href={`${rutaEntidad('obras', NUEVO)}?serie=${elemento.id}`} className={styles.botonClaro}>Añadir obra a esta serie</Link>
              </div>
              {elemento.obras.length
                ? <ul className={styles.hilera}>{elemento.obras.map(({ id, title, images }) => <PiezaObra key={id} id={id} titulo={title} foto={images[0]} />)}</ul>
                : <p>Todavía no tiene obras.</p>}
            </section>
          )}
        </div>
      </div>

      {(esNuevo || sucio) && (
        <div className={styles.guardar}>
          {subida && <progress className={styles.avance} aria-label='Subida de las fotos' value={subida.total} />}
          <p role={fallo ? 'alert' : 'status'}>
            {fallo || progreso || (esNuevo ? `No se publica hasta que ${la === 'el' ? 'lo' : 'la'} guardes` : `Has cambiado: ${enumerar(cambiados.map(nombreCampo))}`)}
          </p>
          <button type='button' className={styles.botonSecundario} disabled={Boolean(progreso)} onClick={descartar}>{esNuevo ? 'Cancelar' : 'Descartar'}</button>
          <button type='submit' form='ficha' className={styles.botonClaro} disabled={Boolean(progreso)}>{esNuevo ? `Guardar ${una}` : 'Guardar cambios'}</button>
        </div>
      )}

      {pendiente && (
        <Dialogo titulo='Tienes cambios sin guardar' alCerrar={quedarse}>
          <p>{esNuevo ? `${mayuscula(la)} ${una} todavía no se ha guardado.` : `Has cambiado: ${enumerar(cambiados.map(nombreCampo))}.`}</p>
          <div className={styles.acciones}>
            <button type='button' className={`${styles.enlace} ${styles.peligro}`} onClick={pendiente}>Salir sin guardar</button>
            <button type='button' className={styles.botonClaro} onClick={quedarse}>Seguir aquí</button>
            <button
              type='button'
              className={styles.boton}
              onClick={() => {
                quedarse()
                guardar(pendiente)
              }}
            >
              Guardar y salir
            </button>
          </div>
        </Dialogo>
      )}

      {eliminando && (
        <Eliminar
          entidad={entidad}
          nombre={inicial[titulo]}
          obras={entidad === 'series' ? elemento.obras.length : 0}
          otrasSeries={series.filter(({ id }) => id !== elemento.id)}
          eliminar={eliminar}
          alCerrar={() => setEliminando(false)}
        />
      )}
    </>
  )
}
