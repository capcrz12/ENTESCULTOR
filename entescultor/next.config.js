// Next expone por sí solo las variables NEXT_PUBLIC_* (por ejemplo NEXT_PUBLIC_API_URL),
// así que no hace falta un bloque `env`.
//
// Sin `images.domains` ni `remotePatterns`: next/image solo se usa con imágenes del propio
// frontend. Las fotos de Cloudinary se optimizan en Cloudinary (lib/cloudinary.js, #48).

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
