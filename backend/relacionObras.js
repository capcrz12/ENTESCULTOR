// Lo que relaciona obras, series y fotos: Serie.obras, la miniatura de cada serie y las fotos
// que se pueden borrar de Cloudinary. Lo usan los controladores de obras y de series.
const Obra = require('./models/Obra')
const Serie = require('./models/Serie')
const deleteImage = require('./controllers/deleteImage')

// Solo se borra de Cloudinary una imagen que ya no usa ninguna obra ni ninguna serie
const borrarSiNoSeUsa = async (imagen) => {
  const enUso = (await Obra.exists({ images: imagen })) || (await Serie.exists({ image: imagen }))
  if (!enUso) await deleteImage(imagen)
}

// Miniatura para una serie que se ha quedado sin la suya: la portada de cualquiera de sus obras
const otraMiniatura = async (serieId) => {
  const obra = await Obra.findOne({ serieId, 'images.0': { $exists: true } })
  return obra ? obra.images[0] : ''
}

// Saca una obra de su serie. Si la miniatura era una foto suya, pasa a la de otra obra.
const sacarDeSerie = async (obra, serieId) => {
  await Serie.updateOne({ _id: serieId }, { $pull: { obras: obra._id } })
  const serie = await Serie.findById(serieId)
  if (serie && obra.images.includes(serie.image)) {
    serie.image = await otraMiniatura(serieId)
    await serie.save()
  }
}

// Añade una obra a una serie. Si la serie no tenía miniatura, toma la portada de la obra.
const meterEnSerie = async (obra, serieId) => {
  await Serie.updateOne({ _id: serieId }, { $addToSet: { obras: obra._id } })
  if (obra.images.length > 0) {
    await Serie.updateOne({ _id: serieId, image: { $in: [null, ''] } }, { image: obra.images[0] })
  }
}

// Fotos que una obra ha dejado de tener: se cambian las miniaturas que las usaban y se borran.
// Llamar cuando la obra ya está guardada sin ellas.
const retirarFotos = async (obra, fotos) => {
  for (const foto of fotos) {
    for (const serie of await Serie.find({ image: foto })) {
      const deLaObra = String(obra.serieId) === String(serie._id) && obra.images[0] !== foto && obra.images[0]
      serie.image = deLaObra || await otraMiniatura(serie._id)
      await serie.save()
    }
    await borrarSiNoSeUsa(foto)
  }
}

const eliminarObra = async (id) => {
  const obra = await Obra.findByIdAndDelete(id)
  if (!obra) return
  await Serie.updateMany({ obras: obra._id }, { $pull: { obras: obra._id } })
  await retirarFotos({ serieId: null, images: [] }, obra.images)
}

// Si una foto puede representar a la obra en la portada de la web (#134): tiene que ser suya o la portada
// de su serie. Sin serie, la obra no tiene página a la que enlazar.
const valeParaPortada = (foto, images, serie) => Boolean(serie && foto) && (images.includes(foto) || serie.image === foto)

module.exports = { borrarSiNoSeUsa, sacarDeSerie, meterEnSerie, retirarFotos, eliminarObra, valeParaPortada }
