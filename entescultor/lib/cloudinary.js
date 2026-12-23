// Fotos de Cloudinary optimizadas al vuelo (#48).
//
// Las imágenes se suben tal cual (JPG, PNG…) y Cloudinary guarda el original. La web las
// pide con transformaciones en la URL, que Cloudinary genera la primera vez y guarda:
// - f_auto: AVIF o WebP si el navegador los admite (JPG si no);
// - q_auto: la compresión más fuerte que no se nota a simple vista;
// - c_limit,w_N: como mucho N px de ancho, sin agrandar nunca la foto.
// Con srcset y sizes, cada navegador descarga solo el tamaño que va a mostrar.
// Una URL que no es de Cloudinary se devuelve tal cual.

const SUBIDA = '/image/upload/'

// Anchos que se ofrecen en srcset (en px reales, ya con la densidad de pantalla)
export const ANCHOS = [320, 480, 640, 828, 1080, 1440, 1920]

export const esCloudinary = (url) =>
  typeof url === 'string' && url.startsWith('https://res.cloudinary.com/') && url.includes(SUBIDA)

// `recorte` ([x, y, lado], en px del original) deja solo ese cuadrado, antes de cambiar el tamaño
export const urlCloudinary = (url, ancho, recorte) => {
  if (!esCloudinary(url)) return url
  const transformacion = ['f_auto', 'q_auto', ancho && `c_limit,w_${ancho}`].filter(Boolean).join(',')
  const [x, y, lado] = recorte ?? []
  const previa = recorte ? `c_crop,x_${x},y_${y},w_${lado},h_${lado}/` : ''
  return url.replace(SUBIDA, `${SUBIDA}${previa}${transformacion}/`)
}

// Atributos src, srcSet y sizes para un <img>. `sizes` dice qué ancho ocupará la foto
// en pantalla (por ejemplo '(min-width: 1024px) 45vw, 88vw').
export const imagenCloudinary = (url, sizes, anchos = ANCHOS) => {
  if (!esCloudinary(url)) return { src: url }
  return {
    src: urlCloudinary(url, 1080),
    srcSet: anchos.map((ancho) => `${urlCloudinary(url, ancho)} ${ancho}w`).join(', '),
    sizes,
  }
}

// Miniatura cuadrada de lado `lado` px en pantalla, para pantallas de hasta 3x
export const miniaturaCloudinary = (url, lado) => urlCloudinary(url, lado * 3)

// Fotos de los listados del panel: todas con el mismo alto y sin recortar. Un solo tamaño para
// todas (el doble del mayor que se ve) para que Cloudinary genere una única versión de cada foto.
export const fotoDeListado = (url) =>
  esCloudinary(url) ? url.replace(SUBIDA, `${SUBIDA}f_auto,q_auto,c_limit,h_500/`) : url

// Foto para la vista previa al compartir (#49): 1200 × 630, sobre el color de fondo de la web. La
// escultura se ve entera; recortada a esa forma, casi todas perderían la cabeza o la base.
export const imagenParaCompartir = (url) =>
  esCloudinary(url) ? url.replace(SUBIDA, `${SUBIDA}f_jpg,q_auto,c_pad,w_1200,h_630,b_rgb:242424/`) : url
