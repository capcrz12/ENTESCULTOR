// El encuadre de una obra en la portada (#134) es un cuadrado dentro de la foto: [x, y, lado], en px de la
// foto original. `medidas` es { ancho, alto }, las de esa foto.

// Por debajo de este lado, la foto se ve borrosa en una pantalla grande
export const LADO_NITIDO = 800

const entre = (minimo, valor, maximo) => Math.min(Math.max(valor, minimo), maximo)

export const limites = ({ ancho, alto }) => {
  const mayor = Math.min(ancho, alto)
  return { menor: Math.min(400, mayor), mayor }
}

// El mismo encuadre, metido dentro de la foto
export const ajustar = ([x, y, lado], medidas) => {
  const { menor, mayor } = limites(medidas)
  const l = entre(menor, lado, mayor)
  return [entre(0, x, medidas.ancho - l), entre(0, y, medidas.alto - l), l]
}

// Cambia el tamaño sin mover el centro
export const cambiarLado = ([x, y, lado], nuevo, medidas) => {
  const { menor, mayor } = limites(medidas)
  const l = entre(menor, nuevo, mayor)
  return ajustar([x + (lado - l) / 2, y + (lado - l) / 2, l], medidas)
}

// Para empezar: casi todo el ancho y arriba, que es donde suele estar la cabeza
export const encuadreInicial = ({ ancho, alto }) => {
  const lado = Math.min(ancho, alto) * 0.9
  return ajustar([(ancho - lado) / 2, alto * 0.08, lado], { ancho, alto })
}

// En px enteros, que es como se guarda. Hacia abajo, para que no se salga de la foto.
export const redondear = (recorte) => recorte.map(Math.floor)
