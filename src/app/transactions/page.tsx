'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { db } from '@/lib/db'
import { formatRupiah } from '@/lib/utils'
import Link from 'next/link'
import { FileText, Plus, Clock, Check, Gift, Search } from 'lucide-react'

export default function TransactionsPage() {
  const [txns, setTxns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/login'); return }
      loadTransactions()
    })
  }, [])

  async function loadTransactions() {
    const { data } = await db.getTransactions()

    const full = await Promise.all((data || []).map(async (t: any) => {
      const { data: lines } = await db.getLinesOmzet(t.id)
      const total_omzet = (lines || []).reduce((s: number, l: any) => s + Number(l.line_omzet), 0)
      return { ...t, total_omzet, total_amount: total_omzet + Number(t.ongkir) }
    }))
    setTxns(full)
    setLoading(false)
  }

  const filtered = txns.filter((t: any) =>
    t.nomor_bon.toLowerCase().includes(search.toLowerCase()) ||
    (t.customers?.name || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Memuat...</div>

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><FileText size={24} /> Transaksi (Bon)</h1>
        <Link href="/transactions/new" className="btn btn-success"><Plus size={18} /> Baru</Link>
      </div>

      <div className="relative mb-4 search-field">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{color:'var(--text-dim)'}} />
        <input type="text" placeholder="Cari no. bon atau pelanggan..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--card)', border:'1px solid var(--border)', color:'var(--text)'}} />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 card"><FileText size={48} className="mx-auto mb-3" style={{color:'var(--text-dim)'}} />
          <p style={{color:'var(--text-dim)'}}>Belum ada transaksi.</p>
          <Link href="/transactions/new" className="btn btn-success mt-4"><Plus size={18} /> Buat Transaksi</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr style={{background:'var(--card2)'}}>
              <th className="p-3 text-left">Tgl</th>
              <th className="p-3 text-left">No. Bon</th>
              <th className="p-3 text-left hidden sm:table-cell">Pelanggan</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Aksi</th>
            </tr></thead>
            <tbody>
              {filtered.map((t: any) => (
                <tr key={t.id} className="border-t" style={{borderColor:'var(--border)', opacity: t.status === 'Lunas' ? 0.7 : 1}}>
                  <td className="p-3">{t.tanggal}</td>
                  <td className="p-3 font-semibold">{t.nomor_bon} {t.is_bonus ? <Gift size={14} className="inline" style={{color:'var(--kuning)'}} /> : ''}</td>
                  <td className="p-3 hidden sm:table-cell">{t.customers?.name}</td>
                  <td className="p-3 text-right font-semibold">{formatRupiah(t.total_amount)}</td>
                  <td className="p-3 text-center">
                    {t.status === 'Lunas'
                      ? <span className="badge badge-success"><Check size={12} /> Lunas</span>
                      : <span className="badge badge-warning"><Clock size={12} /> Piutang</span>}
                  </td>
                  <td className="p-3 text-center">
                    <Link href={`/transactions/${t.id}`} className="text-xs font-semibold hover:underline" style={{color:'var(--biru)'}}>Detail</Link>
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
