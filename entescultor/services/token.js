let token = null

// setToken(null) borra el token en memoria (al cerrar sesión o cuando caduca)
export const setToken = newToken => {
  token = newToken ? `Bearer ${newToken}` : null
}

export const getToken = () => {
  return token
}
