import React from 'react'
import styles from '@/styles/panel.module.css'
import { PERIODOS } from '@/lib/formatoEstadisticas'

export default function SelectorPeriodo ({ dias, setDias }) {
  return (
    <div className={styles.selector} role='group' aria-label='Periodo'>
      {PERIODOS.map((periodo) => (
        <button
          key={periodo.dias}
          type='button'
          aria-pressed={dias === periodo.dias}
          onClick={() => setDias(periodo.dias)}
        >
          {periodo.nombre}
        </button>
      ))}
    </div>
  )
}
