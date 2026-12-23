import { Crimson_Text, Roboto } from 'next/font/google'

// Letras de la web y del panel (#49). Next las descarga al compilar y las sirve desde el propio
// dominio: el navegador no pide nada a Google. Se usan con las variables CSS --roboto y --crimson.
const roboto = Roboto({ subsets: ['latin'], variable: '--roboto' })
const crimson = Crimson_Text({ subsets: ['latin'], weight: ['400', '600'], variable: '--crimson' })

// Para el className de <html>
export const fuentes = `${roboto.variable} ${crimson.variable}`
