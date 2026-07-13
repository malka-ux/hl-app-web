'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LogoutPage() {
  const router = useRouter()

  useEffect(() => {
    // Clear session dari localStorage & redirect
    localStorage.removeItem('sb-ijnxhbqnlwiuyrluvnpk-auth-token')
    router.push('/login')
  }, [])

  return <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Keluar...</div>
}
