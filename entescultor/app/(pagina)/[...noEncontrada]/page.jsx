import { notFound } from 'next/navigation'

// Cualquier URL que no coincida con otra ruta muestra la página 404 propia (not-found.jsx)
export default function RutaNoEncontrada () {
  notFound()
}
