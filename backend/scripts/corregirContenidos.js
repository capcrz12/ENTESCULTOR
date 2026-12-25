// Corrige los contenidos con lo que recoge el informe sobre el autor (#54): textos y títulos de eventos y
// artículos, enlaces que ya no funcionan, contenidos repetidos, las medidas de «Cello» y la biografía.
//
// Solo cambia lo que sigue como estaba (`antes`): si alguien lo ha editado en el panel, avisa y lo deja.
// Se puede ejecutar varias veces. Antes de guardar nada, deja una copia de los originales junto al script.
//
// Uso, desde backend/ y con MONGO_DB_URI en el .env:
//   node scripts/corregirContenidos.js            → solo informa de lo que haría
//   node scripts/corregirContenidos.js --aplicar  → lo guarda
const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const Articulo = require('../models/Articulo')
const Autor = require('../models/Autor')
const Evento = require('../models/Evento')
const Hito = require('../models/Hito')
const Obra = require('../models/Obra')
const { guardarConSlug } = require('../slug')

const VIDEO_CINCO_PILARES = 'https://www.youtube.com/watch?v=JfuDJsE6X3Y'
const CAPTURA_TELEALMERIA = 'https://res.cloudinary.com/dpbplocvq/image/upload/v1736594657/articulos/teleprensa_cinco_pilares.jpg'

// Dentro de un artículo largo solo se cambian estos trozos, no el texto entero
const TITULO_SIN_TILDE = ['bajo el titulo', 'bajo el título']
const PERMANECERA = ['pèrmanecerá', 'permanecerá']

// - campos: { campo: [antes, después] }, con el valor entero.
// - trozos: [antes, después] dentro del texto.
// - final: una línea que se añade al texto, para no perder de qué medio es si se quita el enlace.
const EVENTOS = [
  {
    id: '64e4c172837f543dd80bafd2', // Fragmentos
    campos: {
      nota: [
        'En julio de 2021 se inaugura la exposición "Fragmentos", le presentamos el vídeo',
        'Diecisiete esculturas en la Sala 1 y el Patio Central de la Casa de las Tejerinas, del 30 de julio al 28 de agosto de 2021. En la inauguración se estrenó una obra de Juan Cruz-Guevara compuesta para la ocasión, interpretada en directo por Carmen Pastor y Anabel Cruz.',
      ],
    },
  },
  {
    id: '64e4c9680904e8c122de05d2', // Silentia
    campos: {
      nota: [
        'La obra "Silentia" finalista en el XIX Certamen de Pintura y Escultura Ciudad de Melilla',
        '«Silentia», en acero pintado y terracota, fue finalista en el XIX Certamen Nacional de Pintura y Escultura Ciudad de Melilla.',
      ],
    },
  },
  {
    id: '678256254fa3991248f13c3a', // Cinco Pilares, Museo Ibáñez: el vídeo estaba en un evento aparte (REPETIDOS)
    campos: { url: ['', VIDEO_CINCO_PILARES] },
  },
  {
    id: '678257cbe3a48833ef48d912', // Cinco Pilares, Almería
    campos: {
      nota: ['', 'Nueve esculturas, cinco pilares y cuatro guardianes, en la sala Jesús de Perceval del Museo de Arte de Almería, del 4 de mayo al 3 de junio de 2018. Fue la primera exposición de escultura de la sala.'],
    },
  },
  {
    id: '6782588fa0fb80f0e77a5d33', // Minotauro
    campos: {
      nota: ['', 'La exposición se inauguró el 24 de febrero de 2015 en el IES Juan Rubio Ortiz de Macael, dentro de los actos del Día de Andalucía. Se estrenó «Moira», del compositor Juan Cruz-Guevara, interpretada por el Departamento de Música del centro. Hubo también una lectura del mito a cargo del Departamento de Lenguas Clásicas y una crítica del filólogo Joaquín Aguirre López.'],
    },
  },
  {
    id: '67825bbb36502f3771fb0de9', // Eris: tenía el texto de otra exposición
    campos: {
      nota: [
        'El próximo 16 de abril a las 20:30 se inaugura la exposición " La materia y la conciencia" quedais todos invitados al acto.',
        '«Eris» fue seleccionada en el II Concurso Internacional de Escultura de la Fundación AguaGranada. Se presentaron 46 obras, y unas treinta se expusieron entre abril y mayo de 2012 en los jardines del Carmen del Aljibe del Rey, en Granada.',
      ],
    },
  },
  { id: '67825bf136502f3771fb0ded', texto: 'nota', trozos: [['Alguibe', 'Aljibe']] }, // Nexo
]

const ARTICULOS = [
  {
    id: '678254e2762a2e1d2e257822', // Telealmería: el texto solo estaba en la captura
    campos: {
      title: ['EXPOSICIÓN SALA JESUS DE PERCEBAL', '«Cinco Pilares», de Indalecio Pérez Entrena, primera exposición de esculturas de la sala Jesús de Perceval del Espacio 2'],
      url: ['http://www.telealmerianoticias.es/2018/cinco-pilares-de-indalecio-perez-entrena-primera-exposicion-de-esculturas-de-la-sala-jesus-de-perceval-del-espacio-2-349173.html', ''],
      texto: ['', `Con una intensa actividad desde su apertura, la sala Jesús de Perceval, situada en la planta sótano del Museo de Arte de Almería en su ‘Espacio 2’, ha recibido numerosas exposiciones de pintores almerienses contemporáneos, salvo una selecta colección del pintor que le da nombre. Desde hace unos días, se ha añadido una nueva excepción a su historial, ya que es la primera vez que este espacio alberga una exposición de esculturas. Se trata de ‘Cinco Pilares’, una serie de nueve creaciones del almeriense Indalecio Pérez Entrena y que se podrá visitar hasta el próximo 3 de junio, producida por la Fundación de Arte Ibáñez Cosentino y como parte de la programación de la ‘Primavera Cultural’, puesta en marcha por el Área de Cultura, Educación y Tradiciones del Ayuntamiento de Almería.

Según el director del Museo de Arte, Juan Manuel Martín, la exposición refleja “el equilibrio a través de la escultura”, también dentro de la obra del artista puesto que “son las más maduras y personales del autor, tanto en su ejecución como en su concepción simbólica y entidad filosófica. Donde la acusada geometría de las estructuras de inspiración arquitectónica que sustentan el conjunto, y en las que se hacen evidentes las influencias que ha tenido de artistas como Oteiza o Chillida, invitan al recogimiento y a la reflexión”.

Pérez Entrena explica que cinco de las esculturas son “‘Conocimiento’, ‘Dedicación’, ‘Naturaleza’, ‘Tierra’ y ‘Relación’, que son los cinco pilares que sustentan, desde mi punto de vista, la sociedad y que se van perdiendo”. Además de estas cinco esculturas, se suman otras cuatro, “por eso cada pilar tiene su vigilante, exceptuando el de la ‘Relación’, porque en la relación humana no hay nada que guardar. Los guardianes funcionan como las antiguas esfinges, están con los ojos cerrados esperando a que alguien agreda algunos de los pilares que sustentan la sociedad”, detalla.

El escultor almeriense afirma que su método de trabajo siempre suele ser por series. “Ahora mismo estoy llevando a cabo una serie ‘Sensual’. Hay otra serie que se llama ‘Fragmentos’, que son pequeños flash de cosas que me llaman la atención, hay otra serie ‘gótica’, serie ‘agua’, serie ‘viento’. Aunque esta es la primera vez que he compuesto con acero y terracota”, concluye Indalecio Pérez Entrena.

Publicado en Telealmería Noticias.`],
    },
  },
  {
    id: '64e3901937c414aab38a193a', // Diario de Almería: el texto dice «hoy viernes 8 de junio»
    campos: { fecha: ['28/06/2018', '08/06/2018'] },
    trozos: [['<<', '«'], ['obras.>> Con', 'obras». Con']],
  },
  {
    id: '64e38ee137c414aab38a192c', // Gótico I
    trozos: [
      ['unos dias', 'unos días'],
      ['centimetros', 'centímetros'],
      ['Entrena. . Un', 'Entrena. Un'],
      ['escultura.>>.Inspirada', 'escultura». Inspirada'],
      ['sí.>> La', 'sí». La'],
      ['<<', '«'],
    ],
  },
  { id: '67825547762a2e1d2e257828', campos: { title: ['entrevista radiofónica', 'Entrevista en Radio Filabres'] } },
  {
    id: '6782564f4fa3991248f13c3d', // La Voz: el titular estaba repetido en el texto
    trozos: [['Indalecio Pérez Entrena expone sus esculturas en Diputación. \n', '']],
  },
  {
    id: '678256b6b08e5d258ebaef69', // La Comarca: llevaba la captura de Telealmería
    campos: {
      title: ['Artículo publicado en la comarca noticias', 'El Museo Ibáñez lleva a Diputación 18 obras bajo el título «Indalecio Pérez Entrena: 1988-2012»'],
      url: ['http://lacomarcanoticias.com/noticias/articulo/el-museo-ibanez-lleva-a-diputacion-18-obras-bajo-el-titulo-indalecio-perez-entrena-1988-2012/', ''],
      image: [CAPTURA_TELEALMERIA, ''],
    },
    trozos: [['El Museo Ibáñez lleva a Diputación 18 obras bajo el titulo: ‘Indalecio Pérez Entrena: 1988-2012’\n', ''], TITULO_SIN_TILDE, PERMANECERA],
    final: 'Publicado en La Comarca Noticias.',
  },
  {
    id: '6782571f145d871ac44bc136', // Almería 24h
    campos: {
      title: ['Artículo publicado en Almería 24 horas', 'Diputación inaugura una retrospectiva de Indalecio Pérez Entrena con 18 esculturas'],
      url: ['http://www.almeria24h.com/noticia.php?noticia=16328', ''],
    },
    trozos: [['Diputación inaugura una retrospectiva de Indalecio Pérez Entrena con 18 esculturas. \n \n\n', ''], TITULO_SIN_TILDE, PERMANECERA],
    final: 'Publicado en Almería 24h.',
  },
  {
    id: '67825772e3a48833ef48d910', // Novapolis: su web ha cambiado de direcciones
    campos: {
      title: ['Artículo publicado en Novapolis', 'Indalecio Pérez Entrena mira al pasado desde el Patio de Luces de la Diputación'],
      url: ['http://www.novapolis.es/index.php/deportes-cultura-y-espectaculos-163/31578-indalecio-perez-entrena-', 'https://novapolis.es/indalecio-perez-entrena-mira-al-pasado-desde-el-patio-de-luces-de-la-diputacion/'],
    },
    trozos: [['Indalecio Pérez Entrena mira al pasado desde el Patio de Luces de la Diputación. \n', '']],
  },
  {
    id: '678392d147165c3cd13b1a2e', // El Almería
    campos: { title: ['Artículo publicado en elalmeria.es', 'El Patio de Luces acoge una retrospectiva de Pérez Entrena con 18 esculturas'] },
    trozos: [['El Patio de Luces acoge una retrospectiva de Pérez Entrena con 18 esculturas. \r\n\r\n', ''], TITULO_SIN_TILDE],
  },
  {
    id: '678393c03ca8986878d6cca8', // Almería 24h, inauguración en la Casa Ibáñez
    campos: { url: ['http://www.almeria24h.com/noticia.php?noticia=14248', ''] },
    final: 'Publicado en Almería 24h.',
  },
  // El medio ya sale en el enlace de cada uno
  {
    id: '678394689d7284c7da8c6284',
    campos: { title: ['El museo \'Casa Ibáñez\' ultima los detalles de la exposición antológica dedicada al escultor Indalecio Pérez Entrena (El Ideal)', 'El museo \'Casa Ibáñez\' ultima los detalles de la exposición antológica dedicada al escultor Indalecio Pérez Entrena'] },
  },
  {
    id: '678394a39d7284c7da8c6286',
    campos: { title: ['Las esculturas de Pérez Entrena llenan una sala del Museo Ibáñez (ElAlmeria.es)', 'Las esculturas de Pérez Entrena llenan una sala del Museo Ibáñez'] },
  },
  {
    id: '678394df9d7284c7da8c6288',
    campos: { title: ['Indalecio Pérez Entrena inaugura una muestra de escultura en el Museo Ibáñez (ElAlmeria.es)', 'Indalecio Pérez Entrena inaugura una muestra de escultura en el Museo Ibáñez'] },
  },
  {
    id: '6783952d9d7284c7da8c628a',
    campos: { title: ['El Museo Ibáñez prepara una antológica del escultor Indalecio Pérez Entrena (ElAlmeria.es)', 'El Museo Ibáñez prepara una antológica del escultor Indalecio Pérez Entrena'] },
  },
  {
    id: '6783955e9d7284c7da8c628c',
    campos: { title: ['Indalecio Pérez Entrena: la materia y la conciencia.Desde el 18 de enero en el Museo Casa Ibañez de Olula del Rio (Arte51)', 'Indalecio Pérez Entrena: la materia y la conciencia. Desde el 18 de enero en el Museo Casa Ibáñez de Olula del Río'] },
  },
  {
    id: '67839598e5dae6fd64631647',
    campos: { title: ['El escultor Pérez Entrena muestra su obra en el Museo Casa Ibáñez (almeria360.com)', 'El escultor Pérez Entrena muestra su obra en el Museo Casa Ibáñez'] },
  },
]

const OBRAS = [
  { id: '67645d66e060d058b9f70d83', campos: { alto: [1, 60], ancho: [1, 58], largo: [1, 50] } }, // Cello
]

// La biografía era un solo párrafo
const AUTOR = {
  trozos: [
    ['empedrado artístico. Fue su padre', 'empedrado artístico.\n\nFue su padre'],
    ['Miguel Moreno.Comienza sus estudios', 'Miguel Moreno.\n\nComienza sus estudios'],
  ],
}

// Se borran. Ninguno tiene fotos. `title` es para comprobar que es el que toca.
const REPETIDOS = [
  { Modelo: Articulo, id: '678255b8762a2e1d2e25782a', title: 'El museo Ibáñez incorpora a su exposición la obra "Gótico I"', motivo: 'mismo texto que «El Museo Ibáñez incorpora a su exposición una escultura de Indalecio Pérez Entrena»' },
  { Modelo: Articulo, id: '6783932447165c3cd13b1a30', title: 'Artículo publicado en la voz de Almería', motivo: 'es la crítica de Andrés García Ibáñez, que ya está en Críticas' },
  { Modelo: Evento, id: '678253d7762a2e1d2e25781f', title: 'Esculturas y música "Cinco Pilares"', motivo: 'su vídeo pasa al evento del Museo Ibáñez' },
]

const NUEVOS = [
  {
    Modelo: Evento,
    datos: {
      title: 'Inauguración de «Signo», IES Juan Rubio Ortiz, Macael',
      fecha: '14/06/2023',
      nota: `El 14 de junio de 2023 se inauguró en la entrada del IES Juan Rubio Ortiz de Macael la escultura «Signo», en piedra y acero corten, cedida al centro por Indalecio Pérez Entrena, profesor del instituto.

«Esta obra es un reconocimiento de lo que representa la labor educativa. He querido dejar plasmado de algún modo la huella que han dejado todas aquellas personas que han pasado por el centro», explicó el escultor.

Colaboraron el Ayuntamiento de Macael, Cuellar Stone, Arte di Piedra D'Macael, José Martínez González y el propio instituto.`,
      enlace: 'https://lacomarcanoticias.com/portada/el-ies-juan-rubio-ortiz-alberga-en-sus-instalaciones-la-obra-escultorica-signo%ef%bf%bc/',
      enTrayectoria: true,
    },
  },
  {
    Modelo: Hito,
    datos: {
      title: '«Enseñanza de la piedra natural», capítulo del libro «Mármol»',
      anioInicio: 2019,
      descripcion: 'Libro colectivo sobre el mármol de Macael, publicado por el Instituto de Estudios Almerienses.',
    },
  },
  {
    Modelo: Articulo,
    datos: {
      title: 'El escultor Indalecio Pérez expone «Fragmentos» en la Casa de Las Tejerinas de Estepona',
      fecha: '28/07/2021',
      texto: 'El Ayuntamiento de Estepona anuncia la exposición: diecisiete esculturas en la Sala 1 y el Patio Central de la Casa de Las Tejerinas, del 30 de julio al 28 de agosto, con entrada libre. En la inauguración se estrena una obra musical de Juan Cruz-Guevara, creada para la ocasión.',
      url: 'https://ayuntamiento.estepona.es/noticia/16291-el-escultor-indalecio-perez-expone-fragmentos-en-la-casa-de-las-tejerinas-de-estepona',
    },
  },
]

const limpio = (valor) => typeof valor === 'string' ? valor.trim() : valor ?? ''

// Qué cambia en un documento: { cambios: { campo: valor nuevo }, avisos: [lo que ya no está como antes] }
const calcular = (actual, { campos = {}, texto = 'texto', trozos = [], final }) => {
  const cambios = {}
  const avisos = []
  for (const [campo, [antes, despues]] of Object.entries(campos)) {
    const valor = limpio(actual[campo])
    if (valor === limpio(antes)) cambios[campo] = despues
    else if (valor !== limpio(despues)) avisos.push(campo)
  }
  if (trozos.length || final) {
    let nuevo = actual[texto] || ''
    for (const [antes, despues] of trozos) {
      if (nuevo.includes(antes)) nuevo = nuevo.split(antes).join(despues)
      else if (despues && !nuevo.includes(despues)) avisos.push(`${texto}: no está «${antes.trim().slice(0, 40)}»`)
    }
    if (final && !nuevo.trim().endsWith(final)) nuevo = `${nuevo.trim()}\n\n${final}`
    if (nuevo !== (actual[texto] || '')) cambios[texto] = nuevo
  }
  return { cambios, avisos }
}

const corto = (valor) => {
  const texto = String(valor ?? '').trim().replace(/\s+/g, ' ')
  return texto.length > 110 ? `${texto.slice(0, 110)}…` : texto || '(vacío)'
}

const main = async () => {
  require('dotenv').config()
  const aplicar = process.argv.includes('--aplicar')
  await mongoose.connect(process.env.MONGO_DB_URI, { dbName: 'entescultor' })

  const autor = await Autor.findOne()
  const pendientes = []
  for (const [Modelo, lista] of [[Evento, EVENTOS], [Articulo, ARTICULOS], [Obra, OBRAS], [Autor, autor ? [{ ...AUTOR, id: autor.id }] : []]]) {
    for (const correccion of lista) {
      const actual = await Modelo.findById(correccion.id)
      if (!actual) {
        console.log(`${Modelo.modelName} ${correccion.id}: ya no existe`)
        continue
      }
      const { cambios, avisos } = calcular(actual, correccion)
      if (!Object.keys(cambios).length && !avisos.length) continue
      console.log(`\n${Modelo.modelName}: ${corto(actual.title || 'biografía')}`)
      for (const aviso of avisos) console.log(`  ! ${aviso}: no está como antes, se queda así`)
      for (const [campo, valor] of Object.entries(cambios)) console.log(`  ${campo}\n    antes:   ${corto(actual[campo])}\n    después: ${corto(valor)}`)
      if (Object.keys(cambios).length) pendientes.push({ Modelo, actual, cambios })
    }
  }

  const borrar = []
  for (const { Modelo, id, title, motivo } of REPETIDOS) {
    const actual = await Modelo.findById(id)
    if (!actual) continue
    if (actual.title.trim() !== title) {
      console.log(`\n! ${title}: ha cambiado, no se borra`)
      continue
    }
    console.log(`\nSe borra: ${title}\n  ${motivo}`)
    borrar.push({ Modelo, actual })
  }

  const crear = []
  for (const { Modelo, datos } of NUEVOS) {
    if (await Modelo.exists({ title: datos.title })) continue
    const nuevo = new Modelo(datos)
    await nuevo.validate()
    console.log(`\nNuevo ${Modelo.modelName}: ${datos.title}`)
    crear.push(nuevo)
  }

  console.log(`\n${pendientes.length} por corregir, ${borrar.length} por borrar y ${crear.length} por crear.`)
  if (!pendientes.length && !borrar.length && !crear.length) return
  if (!aplicar) {
    console.log('Prueba en seco: vuelve a ejecutarlo con --aplicar para guardarlo.')
    return
  }

  const copia = path.join(__dirname, `copia-contenidos-${Date.now()}.json`)
  const originales = [...pendientes, ...borrar].map(({ Modelo, actual }) => ({ modelo: Modelo.modelName, documento: actual.toObject() }))
  fs.writeFileSync(copia, JSON.stringify(originales, null, 2))
  console.log(`Copia de los originales: ${copia}`)

  // Primero lo que se corrige: el vídeo tiene que estar en su sitio antes de borrar el evento repetido
  for (const { Modelo, actual, cambios } of pendientes) await Modelo.updateOne({ _id: actual._id }, cambios, { runValidators: true })
  for (const nuevo of crear) await (nuevo instanceof Hito ? nuevo.save() : guardarConSlug(nuevo)) // un hito no tiene página propia
  for (const { Modelo, actual } of borrar) await Modelo.deleteOne({ _id: actual._id })
  console.log('Hecho.')
}

// Al importarlo no hace nada: solo se ejecuta si se llama directamente
if (require.main === module) {
  main()
    .catch((error) => {
      console.error(error)
      process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
}

module.exports = { EVENTOS, ARTICULOS, OBRAS, AUTOR, REPETIDOS, NUEVOS, calcular }
