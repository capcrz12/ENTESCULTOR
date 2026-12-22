import React from 'react'
import Login from '@/components/login'

export default async function GestionLogin ({ searchParams }) {
  const { caducada } = await searchParams
  return <Login caducada={caducada === '1'} />
}
