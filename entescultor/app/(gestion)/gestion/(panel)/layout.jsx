import React from 'react'
import MenuPanel from '@/components/menuPanel'

// Lo común de las páginas del panel con sesión (todas menos el login)
export default function PanelLayout ({ children }) {
  return (
    <>
      <MenuPanel />
      {children}
    </>
  )
}
