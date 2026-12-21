import React from 'react'
import Login from '@/components/login'

export default function GestionLogin ({ searchParams }) {
  return <Login caducada={searchParams?.caducada === '1'} />
}
