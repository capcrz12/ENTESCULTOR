// Base de las URLs de la API (#32).
// - En el navegador: rutas relativas (/api/...). next.config.js las reenvía al backend, así que
//   la API es del mismo dominio que la web y la cookie de sesión httpOnly es de primera parte.
// - En el servidor (componentes de servidor de Next): la URL completa del backend.
export const API_URL = typeof window === 'undefined' ? process.env.NEXT_PUBLIC_API_URL : ''
