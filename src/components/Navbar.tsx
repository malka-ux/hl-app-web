'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  LayoutDashboard, Users, Package, FileText, BarChart3, LogOut, Store, UserCircle
} from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Beranda', icon: LayoutDashboard },
  { href: '/customers', label: 'Pelanggan', icon: Users },
  { href: '/products', label: 'Barang', icon: Package },
  { href: '/transactions', label: 'Transaksi', icon: FileText },
  { href: '/recap', label: 'Laporan', icon: BarChart3 },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setUserEmail(data.user.email)
    })
  }, [])

  if (pathname === '/login') return null

  const handleLogout = async () => {
    localStorage.removeItem('sb-ijnxhbqnlwiuyrluvnpk-auth-token')
    router.push('/login')
  }

  return (
    <nav className="sticky top-0 z-50 border-b" style={{background:'rgba(10,14,23,0.85)', backdropFilter:'blur(12px)', borderColor:'var(--border)'}}>
      <div className="max-w-6xl mx-auto px-3 md:px-4">
        {/* Desktop */}
        <div className="hidden md:flex items-center h-16 gap-1">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-lg mr-3 shrink-0 gradient-text">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:'var(--biru-gradient)'}}>
              <Store size={18} color="#fff" />
            </div>
            HL
          </Link>
          <div className="flex items-center gap-1 overflow-x-auto">
            {navLinks.map(link => {
              const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
              return (
                <Link key={link.href} href={link.href}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
                  style={{
                    color: isActive ? '#fff' : 'var(--text-dim)',
                    background: isActive ? 'rgba(74,140,255,0.12)' : 'transparent',
                    border: isActive ? '1px solid rgba(74,140,255,0.2)' : '1px solid transparent',
                  }}
                >
                  <link.icon size={16} />
                  {link.label}
                </Link>
              )
            })}
          </div>
          <div className="flex items-center gap-2 ml-auto shrink-0">
            {userEmail && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
                style={{background:'var(--card2)', color:'var(--text-dim)', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                <UserCircle size={14} />
                {userEmail}
              </div>
            )}
            <button onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium shrink-0 transition-all"
              style={{color:'var(--text-dim)', background:'var(--card2)'}}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--merah)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
            >
              <LogOut size={16} />
              Keluar
            </button>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex md:hidden items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-base gradient-text">
            <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{background:'var(--biru-gradient)'}}>
              <Store size={15} color="#fff" />
            </div>
            HL
          </Link>
          <div className="flex items-center gap-1 overflow-x-auto max-w-[65vw]">
            {navLinks.map(link => {
              const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
              return (
                <Link key={link.href} href={link.href}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all"
                  style={{
                    color: isActive ? '#fff' : 'var(--text-dim)',
                    background: isActive ? 'rgba(74,140,255,0.12)' : 'transparent',
                  }}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
          <button onClick={handleLogout} className="p-2 rounded-lg" style={{color:'var(--text-dim)'}}>
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  )
}
