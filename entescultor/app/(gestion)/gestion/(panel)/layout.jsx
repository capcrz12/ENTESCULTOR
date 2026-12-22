import React from 'react'
import styles from '@/styles/panel.module.css'
import { AvisoPanel } from '@/components/avisoPanel'
import MenuPanel from '@/components/menuPanel'

// Lo común de las páginas del panel con sesión (todas menos el login): el menú y los avisos,
// que siguen en pantalla aunque se cambie de página al guardar
export default function PanelLayout ({ children }) {
  return (
    <AvisoPanel>
      <div className={styles.marcoPanel}>
        <MenuPanel />
        {children}
      </div>
    </AvisoPanel>
  )
}
