import { NextResponse } from 'next/server'

// Sin cookie de sesión, /gestion redirige al login sin cargar nada (#32).
// Aquí solo se mira si la cookie existe: la página la valida con el backend antes de cargar
// los datos (el secreto del JWT no sale del backend).
export function middleware (request) {
  if (!request.cookies.get('sesion')) {
    return NextResponse.redirect(new URL('/gestion/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: '/gestion'
}
