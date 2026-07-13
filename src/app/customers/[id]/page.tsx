'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { db } from '@/lib/db'
import { supabase } from '@/lib/supabase'
import { formatRupiah, getMonthName } from '@/lib/utils'
import Link from 'next/link'
import { User, Gift, Target, TrendingUp, Clock, Check, FileText, ArrowLeft, Download, Plus, Search } from 'lucide-react'

export default function CustomerDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [customer, setCustomer] = useState<any>(null)
  const [txns, setTxns] = useState<any[]>([])
  const [bonus, setBonus] = useState({bonus_available:0, accumulated:0, threshold:0, remainder:0})
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)
  const [settling, setSettling] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.push('/login') })
    loadData()
  }, [month, year])

  async function loadData() {
    const cid = parseInt(params.id as string)
    const { data: cArr } = await db.getCustomer(cid)
    const c = cArr?.[0]
    if (!c) { router.push('/customers'); return }
    setCustomer(c)

    // Transactions for this month
    const { data: t } = await db.getTransactionsByCustomer(cid, month, year)

    const full = await Promise.all((t || []).map(async (tx: any) => {
      const { data: lines } = await db.getLinesOmzet(tx.id)
      const omzet = (lines || []).reduce((s: number, l: any) => s + Number(l.line_omzet), 0)
      return { ...tx, total_omzet: omzet, total_amount: omzet + Number(tx.ongkir) }
    }))
    setTxns(full)

    // Bonus calc
    const { data: paidTxns } = await db.getTransactionsLunas(cid)
    let accumulated = 0
    for (const pt of paidTxns || []) {
      const { data: lines } = await db.getLinesOmzet(pt.id)
      accumulated += (lines || []).reduce((s: number, l: any) => s + Number(l.line_omzet), 0)
    }
    const threshold = Number(c.bonus_threshold)
    const { data: granted } = await db.getBonusGranted(cid)
    const consumed = (granted || []).reduce((s: number, g: any) => s + Number(g.amount_consumed), 0)
    const available = Math.max(0, Math.floor((accumulated - consumed) / threshold))
    setBonus({ bonus_available: available, accumulated, threshold, remainder: (accumulated - consumed) % threshold })
    setLoading(false)
  }

  async function settleMonth() {
    if (!confirm(`Set Lunas semua transaksi bulan ${month}/${year}?`)) return
    setSettling(true)
    const unpaid = txns.filter(t => t.status === 'Piutang')
    for (const t of unpaid) {
      await db.updateTransaction(t.id, { status: 'Lunas', payment_date: new Date().toISOString().split('T')[0] })
    }
    setSettling(false)
    loadData()
  }

  const unpaidTotal = txns.filter(t => t.status === 'Piutang').reduce((s: number, t: any) => s + t.total_amount, 0)

  if (loading) return <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Memuat...</div>
  if (!customer) return null

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><User size={24} /> {customer.name}</h1>
        <Link href="/customers" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border" style={{background:'var(--card2)',color:'var(--text)',borderColor:'var(--border)'}}>
          <ArrowLeft size={16} /> Semua Pelanggan
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="card p-4" style={{borderLeft:'3px solid var(--biru)'}}>
          <div className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1 mb-1" style={{color:'var(--text-dim)'}}><Gift size={12} /> Bonus Tersedia</div>
          <div className="text-2xl font-extrabold" style={{color:'var(--biru)'}}>{bonus.bonus_available}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Total Belanja</div>
          <div className="text-xl font-extrabold">{formatRupiah(bonus.accumulated)}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Batas Bonus</div>
          <div className="text-xl font-extrabold">{formatRupiah(bonus.threshold)}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Sisa ke Bonus</div>
          <div className="text-xl font-extrabold">{formatRupiah(bonus.remainder)}</div>
        </div>
      </div>

      {/* Month selector */}
      <div className="card p-3 flex items-center justify-between flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold" style={{color:'var(--text-dim)'}}>Bulan:</span>
          <select value={month} onChange={e => setMonth(parseInt(e.target.value))}
            className="px-3 py-2 rounded-lg text-sm outline-none" style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}>
            {Array.from({length:12}, (_, i) => i+1).map(m => (
              <option key={m} value={m}>{getMonthName(m)}</option>
            ))}
          </select>
          <select value={year} onChange={e => setYear(parseInt(e.target.value))}
            className="px-3 py-2 rounded-lg text-sm outline-none" style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}>
            {Array.from({length:5}, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {unpaidTotal > 0 && (
        <div className="card p-4 mb-4 flex items-center justify-between flex-wrap gap-3" style={{borderLeft:'3px solid var(--kuning)'}}>
          <div>
            <p className="text-sm" style={{color:'var(--text-dim)'}}>Ada transaksi yang belum dibayar</p>
            <p className="font-bold">{formatRupiah(unpaidTotal)}</p>
          </div>
          <button onClick={settleMonth} disabled={settling}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold" style={{background:'var(--hijau)',color:'#000', opacity: settling ? 0.7 : 1}}>
            <Check size={18} /> Set Lunas Semua
          </button>
        </div>
      )}

      <h2 className="text-lg font-bold mb-3 flex items-center gap-2"><FileText size={20} /> Transaksi {getMonthName(month)} {year}</h2>
      {txns.length === 0 ? (
        <div className="text-center py-12 card"><p style={{color:'var(--text-dim)'}}>Tidak ada transaksi bulan ini.</p></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr style={{background:'var(--card2)'}}>
              <th className="p-3 text-left">Tgl</th>
              <th className="p-3 text-left">Bon</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-center">Status</th>
            </tr></thead>
            <tbody>
              {txns.map((t: any) => (
                <tr key={t.id} className="border-t" style={{borderColor:'var(--border)', opacity: t.status === 'Lunas' ? 0.7 : 1}}>
                  <td className="p-3">{t.tanggal}</td>
                  <td className="p-3 font-semibold"><Link href={`/transactions/${t.id}`} className="hover:underline">{t.nomor_bon}</Link></td>
                  <td className="p-3 text-right font-semibold">{formatRupiah(t.total_amount)}</td>
                  <td className="p-3 text-center">
                    {t.status === 'Lunas' ? <span className="badge badge-success"><Check size={12} /> Lunas</span> : <span className="badge badge-warning"><Clock size={12} /> Piutang</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
