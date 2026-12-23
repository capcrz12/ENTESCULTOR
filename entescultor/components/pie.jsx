import React from 'react'
import Link from 'next/link'
import styles from '@/styles/pie.module.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFacebook } from '@fortawesome/free-brands-svg-icons'

export function Pie () {
  return (
    <div className={styles.div}>
      <nav>
        <div className={styles.barra}>
          <div className={styles.correos}>
            <p>indalecio@entescultor.com</p>
            <p>parainda@hotmail.com</p>
          </div>
          <Link href='https://www.facebook.com/entescultor/' target='_blank' className={styles.facebook} aria-label='Facebook'>
            <FontAwesomeIcon icon={faFacebook} />
          </Link>
        </div>
      </nav>
    </div>
  )
}


