'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { db } from '@/lib/db'
import StatsCard from '@/components/StatsCard'
import { formatRupiah } from '@/lib/utils'
import { Users, Package, FileText, BarChart3, Bolt, Lightbulb, Plus, HandCoins, TrendingUp, Clock, Check } from 'lucide-react'
import Link from 'next/link'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [recap, setRecap] = useState({total_omzet:0,total_laba:0,total_piutang:0,total_paid:0})
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/login'); return }
      loadRecap()
    })
  }, [])

  async function loadRecap() {
    const { data: txns } = await db.getTransactionsLunas()
    let totalOmzet = 0, totalPiutang = 0, totalPaid = 0
    for (const t of txns || []) {
      const { data: lines } = await db.getLinesOmzet(t.id)
      const omzet = (lines || []).reduce((s: number, l: any) => s + Number(l.line_omzet), 0)
      if (t.status === 'Lunas') { totalOmzet += omzet; totalPaid += omzet + Number(t.ongkir) }
      else { totalPiutang += omzet + Number(t.ongkir) }
    }
    setRecap({ total_omzet: totalOmzet, total_laba: 0, total_piutang: totalPiutang, total_paid: totalPaid })
    setLoading(false)
  }

  if (loading) return <div className="text-center py-20 text-sm" style={{color:'var(--text-dim)'}}>Memuat...</div>

  return (
    <div className="px-1 sm:px-0">
      <h1 className="text-xl sm:text-2xl font-extrabold mb-4">Beranda</h1>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-5">
        <StatsCard label="Pendapatan" value={formatRupiah(recap.total_omzet)} icon={<HandCoins size={14} />} />
        <StatsCard label="Untung" value={formatRupiah(recap.total_laba)} icon={<TrendingUp size={14} />} />
        <StatsCard label="Belum Dibayar" value={formatRupiah(recap.total_piutang)} icon={<Clock size={14} />} color="warning" />
        <StatsCard label="Sudah Dibayar" value={formatRupiah(recap.total_paid)} icon={<Check size={14} />} color="success" />
      </div>

      <h2 className="text-base sm:text-lg font-bold mb-3 flex items-center gap-2"><Bolt size={18} style={{color:'var(--kuning)'}} /> Cepat Buat</h2>
      <div className="grid grid-cols-2 gap-2 mb-5">
        <Link href="/customers/new" className="btn btn-primary text-xs sm:text-sm"><Plus size={16} /><Users size={16} className="hidden sm:block" /> Pelanggan</Link>
        <Link href="/products/new" className="btn btn-primary text-xs sm:text-sm"><Plus size={16} /><Package size={16} className="hidden sm:block" /> Barang</Link>
        <Link href="/transactions/new" className="btn btn-success text-xs sm:text-sm"><Plus size={16} /><FileText size={16} className="hidden sm:block" /> Transaksi</Link>
        <Link href="/recap" className="btn text-xs sm:text-sm" style={{background:'var(--card2)',color:'var(--text)',border:'1px solid var(--border)'}}><BarChart3 size={16} /> Laporan</Link>
      </div>

      <div className="p-3 sm:p-4 rounded-xl text-sm leading-relaxed" style={{background:'rgba(74,140,255,0.08)',border:'1px solid rgba(74,140,255,0.2)'}}>
        <Lightbulb size={16} className="inline mr-2" style={{color:'var(--biru)'}} />
        <span style={{color:'var(--biru)'}}><strong style={{color:'var(--text)'}}>Panduan:</strong> Mulai dengan tambah Pelanggan dulu, lalu Barang, baru Transaksi.</span>
      </div>
    </div>
  )
}
