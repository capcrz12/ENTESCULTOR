const obrasRouter = require('express').Router()
const mongoose = require('mongoose')
const Obra = require('../models/Obra')
const Serie = require('../models/Serie')
const userExtractor = require('../middlewares/userExtractor')
// const multer = require('multer')
const { uploadObras } = require('../cloudinaryConfig')
const deleteImage = require('./deleteImage')

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, './images/obras')
//   },
//   filename : (req, file, cb) => {
//     cb(null, file.originalname.replace(/ /g, '_'))
//   }
// })

// const upload = multer({ storage })

obrasRouter.get('/', async (request, response, next) => {
  try {
    const obras = await Obra.find({}).populate('serieId', {
      // Populate == JOIN en SQL
      name: 1, //(muestra la informacion del array obras)
      image: 1, // Con : 1 decimos que queremos que se muestre
    })
    response.json(obras)
  } catch (err) {
    next(err)
  }
})

const SERIE_CAMPOS = { name: 1, image: 1 }

// Obras de las series con ese nombre, o null si no existe ninguna serie con ese nombre
const obrasDeSerie = async (name) => {
  const series = await Serie.find({ name })
  if (series.length === 0) return null
  return Obra.find({ serieId: { $in: series.map(serie => serie._id) } }).populate('serieId', SERIE_CAMPOS)
}

obrasRouter.get('/serie/:name', async (request, response, next) => {
  try {
    const obras = await obrasDeSerie(request.params.name)
    obras ? response.json(obras) : response.status(404).json({ error: 'La serie no existe' })
  } catch (err) {
    next(err)
  }
})

obrasRouter.get('/:id', async (request, response, next) => {
  try {
    const { id } = request.params

    // Compatibilidad: hasta #25 el listado por serie se pedía en /api/obras/<nombre de serie>.
    // Si no es un id de Mongo, se trata como nombre de serie para no romper frontends antiguos.
    if (!mongoose.isObjectIdOrHexString(id)) {
      const obras = await obrasDeSerie(id)
      return obras ? response.json(obras) : response.status(404).json({ error: 'La serie no existe' })
    }

    const obra = await Obra.findById(id).populate('serieId', SERIE_CAMPOS)
    obra ? response.json(obra) : response.status(404).json({ error: 'La obra no existe' })
  } catch (err) {
    next(err)
  }
})

obrasRouter.put(
  '/title/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      title: obra.title,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put('/alto/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params
  const obra = request.body

  const newObraInfo = {
    alto: obra.alto,
  }

  try {
    const result = await Obra.findByIdAndUpdate(id, newObraInfo, { new: true })
    response.json(result)
  } catch (err) {
    next(err)
  }
})

obrasRouter.put(
  '/ancho/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      ancho: obra.ancho,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/largo/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      largo: obra.largo,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/material/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      material: obra.material,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })
      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/serieId/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const obra = request.body

    const newObraInfo = {
      serieId: obra.serieId,
    }

    // Buscamos la serie a la que pertenece
    const serie = await Serie.findById(obra.serieId)

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })

      // Actualizamos el array de obras de la serie
      serie.obras = serie.obras.concat(result._id)
      await serie.save()

      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/deleteImage/:id',
  userExtractor,
  async (request, response, next) => {
    const { id } = request.params
    const cuerpo = request.body

    const obraActual = await Obra.findById(id)

    const serie = await Serie.findOne({ image: cuerpo.image })

    let masObras = await Obra.find({ images: { $all: [cuerpo.image] } })

    // Si masObras solo contiene una obra es porque solo se ha encontrado la obra
    // que queremos borrar, y por tanto la imagen no se usa en otras obras
    if (masObras.length === 1) {
      deleteImage(`.${cuerpo.image}`)
    }

    let imagenes = obraActual.images

    imagenes = imagenes.filter((imagen) => imagen !== cuerpo.image)

    const newObraInfo = {
      images: imagenes,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })

      // Si la miniatura de la serie es la de la obra borrada,
      // se sustituye por la primera encontrada en la coleccion de obras
      // de esa serie
      if (serie !== null) {
        serie.image = imagenes[0]
        await serie.save()
      }

      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.put(
  '/uploadImage/:id',
  userExtractor,
  uploadObras.single('image'),
  async (request, response, next) => {
    const { id } = request.params

    const obraActual = await Obra.findById(id)

    let imagenes = obraActual.images

    imagenes.push(`${request.file.path}`)

    const newObraInfo = {
      images: imagenes,
    }

    try {
      const result = await Obra.findByIdAndUpdate(id, newObraInfo, {
        new: true,
      })

      response.json(result)
    } catch (err) {
      next(err)
    }
  }
)

obrasRouter.delete('/:id', userExtractor, async (request, response, next) => {
  const { id } = request.params

  let obra = await Obra.findById(id)
  if (obra) {
    for (let i = 0; i < obra.images.length; i++) {
      const serie = await Serie.findOne({ image: obra.images[i] })

      const url = `.${obra.images[i]}`

      let masObras = await Obra.find({ images: { $all: [obra.images[i]] } })

      // Si masObras solo contiene una obra es porque solo se ha encontrado la obra
      // que queremos borrar, y por tanto la imagen no se usa en otras obras
      if (masObras.length === 1) {
        deleteImage(url)
      }

      try {
        // Si la miniatura de la serie es la de la obra borrada,
        // se sustituye por la primera encontrada en la coleccion de obras
        // de esa serie
        if (serie !== null) {
          obra = await Obra.findOne({ serieId: serie.id })
          serie.image = obra.images[0]
          await serie.save()
        }
      } catch (err) {
        next(err)
      }
    }
  }

  try {
    await Obra.findByIdAndDelete(id)

    response.status(204).end()
  } catch (err) {
    next(err)
  }
})

obrasRouter.post('/', userExtractor, async (req, res, next) => {
  try {
    const { title, material, largo, ancho, alto, images, serieId } = req.body

    // // Si solo llega una imagen, estará como string; si llegan varias, será array
    // const images = Array.isArray(req.body["images[]"])
    //   ? req.body["images[]"]
    //   : [req.body["images[]"]];

    if (!serieId) {
      return res.status(400).json({ error: 'serieId es obligatorio' })
    }

    const serie = await Serie.findById(serieId)

    if (!serie) {
      return res.status(400).json({ error: 'Serie no encontrada' })
    }

    const newObra = new Obra({
      title,
      images,
      material,
      largo,
      ancho,
      alto,
      serieId: serie._id,
    })

    const savedObra = await newObra.save()

    serie.obras = serie.obras.concat(savedObra._id)
    await serie.save()

    res.json(savedObra)
  } catch (err) {
    next(err)
  }
})

module.exports = obrasRouter
