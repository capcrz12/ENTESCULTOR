// Dirección de cada obra en la web (#42): /series/<serie>/<slug>. Se genera a partir del título al
// crear la obra y no cambia aunque se cambie el título, para no romper los enlaces compartidos.
const Obra = require('./models/Obra')

// «Gótico III» → «gotico-iii»
const aSlug = (texto) => String(texto ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-+|-+$/g, '') || 'obra'

// El primero que no esté en `usados`: «torso», «torso-2», «torso-3»…
const primeroLibre = (base, usados) => {
  let slug = base
  for (let n = 2; usados.has(slug); n++) slug = `${base}-${n}`
  return slug
}

const slugLibre = async (titulo) => {
  const base = aSlug(titulo)
  const parecidas = await Obra.find({ slug: new RegExp(`^${base}(-\\d+)?$`) }, { slug: 1 })
  return primeroLibre(base, new Set(parecidas.map(({ slug }) => slug)))
}

// Guarda una obra nueva con su slug. Si otra se queda con él a la vez (índice único), prueba el siguiente.
const guardarConSlug = async (obra) => {
  for (let intento = 1; ; intento++) {
    obra.slug = await slugLibre(obra.title)
    try {
      return await obra.save()
    } catch (error) {
      if (error.code !== 11000 || intento === 5) throw error
    }
  }
}

module.exports = { aSlug, primeroLibre, guardarConSlug }
