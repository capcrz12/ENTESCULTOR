require('dotenv').config()

// Next expone por sí solo las variables NEXT_PUBLIC_* (por ejemplo NEXT_PUBLIC_API_URL),
// así que no hace falta un bloque `env`.

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'via.placeholder.com',
      'www.entescultor.com',
      'localhost',
      'entback.vercel.app',
      'res.cloudinary.com'
    ]
  },
  async redirects () {
    return [
      {
        source: '/inicio.php',
        destination: '/',
        permanent: true // redirección 308 permanente
      }
    ]
  }
}

module.exports = nextConfig
