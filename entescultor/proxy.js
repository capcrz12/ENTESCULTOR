import { NextResponse } from 'next/server'

// Sin cookie de sesión, el panel redirige al login sin cargar nada (#32).
// Aquí solo se mira si la cookie existe: cada página la valida con el backend antes de cargar
// los datos (lib/sesionServidor.js; el secreto del JWT no sale del backend).
export function proxy (request) {
  if (!request.cookies.get('sesion')) {
    return NextResponse.redirect(new URL('/gestion/login', request.url))
  }
  return NextResponse.next()
}

// Todo el panel menos el propio login
export const config = {
  matcher: ['/gestion', '/gestion/((?!login$).*)']
}
