// Dirección en la web de cada obra (#42), evento, artículo y crítica (#83): /series/<serie>/<slug>,
// /eventos/<slug>… Se genera a partir del título al crearlos y no cambia aunque se cambie el título,
// para no romper los enlaces compartidos.

// «Gótico III» → «gotico-iii»
const aSlug = (texto, vacio) => String(texto ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-+|-+$/g, '') || vacio

// El de un documento, sin mirar si está libre. Una crítica no tiene título: vale quien la firma.
const slugBase = (documento) => aSlug(documento.title ?? documento.autor, documento.constructor.modelName.toLowerCase())

// El primero que no esté en `usados`: «torso», «torso-2», «torso-3»…
const primeroLibre = (base, usados) => {
  let slug = base
  for (let n = 2; usados.has(slug); n++) slug = `${base}-${n}`
  return slug
}

const slugLibre = async (documento) => {
  const base = slugBase(documento)
  const parecidos = await documento.constructor.find({ slug: new RegExp(`^${base}(-\\d+)?$`) }, { slug: 1 })
  return primeroLibre(base, new Set(parecidos.map(({ slug }) => slug)))
}

// Guarda un documento nuevo con su slug. Si otro se queda con él a la vez (índice único), prueba el siguiente.
const guardarConSlug = async (documento) => {
  for (let intento = 1; ; intento++) {
    documento.slug = await slugLibre(documento)
    try {
      return await documento.save()
    } catch (error) {
      if (error.code !== 11000 || intento === 5) throw error
    }
  }
}

module.exports = { slugBase, primeroLibre, guardarConSlug }
