import { SITIO } from '@/lib/metadatos'

// Qué pueden recorrer los buscadores (#50): todo menos el panel y el cambio de contraseña
export default function robots () {
  return {
    rules: { userAgent: '*', disallow: ['/gestion', '/reset'] },
    sitemap: `${SITIO}/sitemap.xml`,
  }
}
