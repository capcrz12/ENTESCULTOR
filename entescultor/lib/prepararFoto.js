// Prepara una foto en el navegador antes de subirla (#37): las del móvil pueden pesar más de
// 10 MB. Se reduce a 2560 px de lado, más de lo que la web llega a enseñar (1920), y se comprime
// sin pérdida visible. De paso, se quitan los datos de la cámara, como el lugar donde se hizo.
const LADO_MAXIMO = 2560
const CALIDAD = 0.85
// Por debajo de esto, y si no es demasiado grande, se sube tal cual
const PESO_LIGERO = 1.5 * 1024 * 1024
// Lo que admite Cloudinary en el plan gratuito
const PESO_MAXIMO = 10 * 1024 * 1024

// Para el selector de archivos. Con las extensiones, porque no todos los sistemas conocen HEIC.
export const FORMATOS = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'

const esHeic = ({ type, name }) => /^image\/hei[cf]/.test(type) || /\.hei[cf]$/i.test(name)
export const esFotoValida = (archivo) => /^image\/(jpeg|png|webp)$/.test(archivo.type) || esHeic(archivo)

const enMegas = (bytes) => `${(bytes / 1024 / 1024).toLocaleString('es-ES', { maximumFractionDigits: 1 })} MB`

const comprimir = async (archivo, imagen) => {
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(imagen.width * escala)
  lienzo.height = Math.round(imagen.height * escala)
  const contexto = lienzo.getContext('2d')
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
  // PNG y WebP pueden tener transparencia, que en JPEG saldría negra. Un navegador que no sepa
  // crear WebP devuelve un PNG, que también la conserva.
  const tipo = /png|webp/.test(archivo.type) ? 'image/webp' : 'image/jpeg'
  const blob = await new Promise((resolve) => lienzo.toBlob(resolve, tipo, CALIDAD))
  lienzo.width = 0 // Libera la memoria sin esperar: en el móvil hay poca
  return blob
}

// Devuelve lo que hay que subir: la foto comprimida o, si así pesa menos, la original
export const prepararFoto = async (archivo) => {
  let lista = archivo
  try {
    const imagen = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
    try {
      const esGrande = Math.max(imagen.width, imagen.height) > LADO_MAXIMO
      if (esGrande || archivo.size > PESO_LIGERO || esHeic(archivo)) {
        const comprimida = await comprimir(archivo, imagen)
        if (comprimida && (comprimida.size < archivo.size || esHeic(archivo))) lista = comprimida
      }
    } finally {
      imagen.close()
    }
  } catch (error) {
    // Fuera de Safari no se puede abrir un HEIC: va el original, que Cloudinary sí sabe convertir
    if (!esHeic(archivo)) throw new Error(`La foto «${archivo.name}» no se puede abrir. Puede que esté dañada: quítala o prueba con otra.`)
  }
  if (lista.size > PESO_MAXIMO) {
    throw new Error(`La foto «${archivo.name}» pesa ${enMegas(lista.size)} y el máximo son 10 MB. Prueba a guardarla en JPG.`)
  }
  return lista
}
