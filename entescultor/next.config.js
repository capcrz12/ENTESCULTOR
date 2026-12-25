// Next expone por sí solo las variables NEXT_PUBLIC_* (por ejemplo NEXT_PUBLIC_API_URL),
// así que no hace falta un bloque `env`.
//
// next/image se usa con imágenes del propio frontend y con las miniaturas de los vídeos de YouTube:
// así las pide nuestro servidor y no el navegador del visitante (#83, #119). Las fotos de Cloudinary
// se optimizan en Cloudinary (lib/cloudinary.js, #48).

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Sin el AGENTS.md que Next crea al arrancar en local: las reglas para la IA están en CLAUDE.md
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    remotePatterns: [new URL('https://i.ytimg.com/vi/*/hqdefault.jpg')]
  },
  // El navegador llama a la API en el propio dominio de la web (/api/...) y Vercel la reenvía
  // al backend. Así la cookie de sesión httpOnly es de primera parte (#32): los dos proyectos
  // están en dominios distintos de vercel.app y Safari bloquearía una cookie de terceros.
  async rewrites () {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`
      }
    ]
  },
  // Direcciones de la web antigua, que los buscadores aún guardan (#50): con una redirección
  // permanente (308) pasan a la nueva sin perder lo que tuvieran ganado
  async redirects () {
    return [
      { source: '/:pagina(inicio|index).php', destination: '/', permanent: true },
      { source: '/:pagina(obra|obras).php', destination: '/series', permanent: true },
      { source: '/:pagina(autor|articulos|eventos|criticas|contacto|series).php', destination: '/:pagina', permanent: true },
    ]
  }
}

module.exports = nextConfig
