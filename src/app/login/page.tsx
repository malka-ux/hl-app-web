'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Store, User, Lock, LogIn } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Isi email dan password'); return }
    setLoading(true)
    setError('')

    try {
      // Login langsung ke Supabase API (lebih reliable)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

      const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { 'apikey': supabaseKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        setError('Email atau password salah. Coba lagi.')
        setLoading(false)
        return
      }

      const data = await res.json()

      // Set session biar supabase client tau kalo udah login
      await supabase.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      })

      router.push('/')
      router.refresh()
    } catch (err: any) {
      setError('Gagal konek ke server. Cek koneksi internet.')
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="card p-8 md:p-10 w-full max-w-sm text-center" style={{border:'1px solid rgba(74,140,255,0.15)', boxShadow:'0 8px 40px rgba(74,140,255,0.08)'}}>
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{background:'var(--biru-gradient)'}}>
          <Store size={32} color="#fff" />
        </div>
        <h1 className="text-3xl font-extrabold mb-1 gradient-text">HL App</h1>
        <p className="text-sm mb-8" style={{color:'var(--text-dim)'}}>Aplikasi Penjualan &amp; Piutang</p>

        <form onSubmit={handleLogin} className="text-left">
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-semibold mb-2" style={{color:'var(--text-dim)'}}>
              <User size={14} /> Email
            </label>
            <input type="email" value={email} required autoFocus
              onChange={e => setEmail(e.target.value)}
              placeholder="Username"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}}
              onFocus={e => e.target.style.borderColor='var(--biru)'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />
          </div>
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-semibold mb-2" style={{color:'var(--text-dim)'}}>
              <Lock size={14} /> Password
            </label>
            <input type="password" value={password} required
              onChange={e => setPassword(e.target.value)}
              placeholder="password"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}}
              onFocus={e => e.target.style.borderColor='var(--biru)'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />
          </div>

          {error && (
            <div className="text-sm mb-4 p-3 rounded-xl" style={{background:'rgba(231,76,60,0.1)', color:'var(--merah)', border:'1px solid rgba(231,76,60,0.2)'}}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="btn btn-primary w-full"
          >
            <LogIn size={18} />
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}
