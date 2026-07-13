'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { db, api } from '@/lib/db'
import { supabase } from '@/lib/supabase'
import { formatRupiah } from '@/lib/utils'
import { BarChart3, Download, Search, Users, User, Tag } from 'lucide-react'

export default function RecapPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>({total_omzet:0,total_laba:0,total_piutang:0,total_paid:0,total_omzet_lm:0,total_omzet_br:0,total_laba_lm:0,total_laba_br:0})
  const [view, setView] = useState('overall')
  const [customerId, setCustomerId] = useState('')
  const [productType, setProductType] = useState('LM')
  const [customers, setCustomers] = useState<any[]>([])
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.push('/login') })
    loadRecap()
  }, [view, customerId, productType, month, year])

  async function loadRecap() {
    setLoading(true)
    let params = 'select=id,status,ongkir,customer_id,is_bonus&status=eq.Lunas&is_bonus=eq.false'
    if (customerId) params += `&customer_id=eq.${parseInt(customerId)}`
    if (month) params += `&gte(tanggal)=${new Date().getFullYear()}-${String(parseInt(month)).padStart(2,'0')}-01`

    const { data: txns } = await api<any[]>('GET', 'transactions', { params })
    const { data: custs } = await db.getCustomers()
    setCustomers(custs || [])

    let total_omzet = 0, total_laba = 0, total_piutang = 0, total_paid = 0
    let omzet_lm = 0, omzet_br = 0, laba_lm = 0, laba_br = 0

    for (const t of txns || []) {
      const { data: lines } = await api<any[]>('GET', 'transaction_lines', { params: `transaction_id=eq.${t.id}&select=line_omzet,laba_hl,products(product_type)` })
      for (const l of lines || []) {
        const omzet = Number(l.line_omzet)
        const laba = Number(l.laba_hl)
        const pt = (l.products as any)?.product_type
        if (pt === 'LM') { omzet_lm += omzet; laba_lm += laba }
        else { omzet_br += omzet; laba_br += laba }
        total_omzet += omzet
        total_laba += laba
      }
      total_paid += total_omzet + Number(t.ongkir)
    }
    // Piutang calc
    const { data: piutangTxns } = await db.getPiutangTransactions()
    for (const t of piutangTxns || []) {
      const { data: lines } = await db.getLinesOmzet(t.id)
      total_piutang += (lines || []).reduce((s: number, l: any) => s + Number(l.line_omzet), 0) + Number(t.ongkir)
    }

    if (productType === 'LM') {
      total_omzet = omzet_lm; total_laba = laba_lm
      omzet_br = 0; laba_br = 0
    } else if (productType === 'BR') {
      total_omzet = omzet_br; total_laba = laba_br
      omzet_lm = 0; laba_lm = 0
    }

    setData({ total_omzet, total_laba, total_piutang, total_paid, total_omzet_lm: omzet_lm, total_omzet_br: omzet_br, total_laba_lm: laba_lm, total_laba_br: laba_br })
    setLoading(false)
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 size={24} />
        <h1 className="text-2xl font-extrabold">Laporan Penjualan</h1>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span style={{color:'var(--text-dim)'}}>Lihat:</span>
          <select value={view} onChange={e => setView(e.target.value)}
            className="px-3 py-2 rounded-lg outline-none" style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}>
            <option value="overall">Semua Pelanggan</option>
            <option value="customer">Per Pelanggan</option>
            <option value="type">Per Jenis</option>
          </select>
          {view === 'customer' && (
            <select value={customerId} onChange={e => setCustomerId(e.target.value)}
              className="px-3 py-2 rounded-lg outline-none" style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}>
              <option value="">Pilih</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
          {view === 'type' && (
            <select value={productType} onChange={e => setProductType(e.target.value)}
              className="px-3 py-2 rounded-lg outline-none" style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}>
              <option value="LM">LM</option>
              <option value="BR">BR</option>
            </select>
          )}
        </div>
      </div>

      {loading ? <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Memuat...</div> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            <div className="card p-4"><div className="text-xs uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Pendapatan</div><div className="text-2xl font-extrabold">{formatRupiah(data.total_omzet)}</div></div>
            <div className="card p-4"><div className="text-xs uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Untung</div><div className="text-2xl font-extrabold">{formatRupiah(data.total_laba)}</div></div>
            <div className="card p-4" style={{borderLeft:'3px solid var(--kuning)'}}><div className="text-xs uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Belum Dibayar</div><div className="text-2xl font-extrabold" style={{color:'var(--kuning)'}}>{formatRupiah(data.total_piutang)}</div></div>
            <div className="card p-4" style={{borderLeft:'3px solid var(--hijau)'}}><div className="text-xs uppercase tracking-wider mb-1" style={{color:'var(--text-dim)'}}>Sudah Dibayar</div><div className="text-2xl font-extrabold" style={{color:'var(--hijau)'}}>{formatRupiah(data.total_paid)}</div></div>
          </div>

          <h2 className="text-lg font-bold mb-3">Per Jenis Barang</h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr style={{background:'var(--card2)'}}>
                <th className="p-3 text-left">Jenis</th>
                <th className="p-3 text-right">Pendapatan</th>
                <th className="p-3 text-right">Untung</th>
              </tr></thead>
              <tbody>
                <tr className="border-t" style={{borderColor:'var(--border)'}}>
                  <td className="p-3"><span className="badge" style={{background:'rgba(93,173,226,0.15)',color:'#5dade2'}}>LM</span></td>
                  <td className="p-3 text-right">{formatRupiah(data.total_omzet_lm)}</td>
                  <td className="p-3 text-right">{formatRupiah(data.total_laba_lm)}</td>
                </tr>
                <tr className="border-t" style={{borderColor:'var(--border)'}}>
                  <td className="p-3"><span className="badge" style={{background:'rgba(245,176,65,0.15)',color:'#f5b041'}}>BR</span></td>
                  <td className="p-3 text-right">{formatRupiah(data.total_omzet_br)}</td>
                  <td className="p-3 text-right">{formatRupiah(data.total_laba_br)}</td>
                </tr>
              </tbody>
              <tfoot><tr style={{background:'var(--card2)'}}>
                <th className="p-3 text-left">Total</th>
                <th className="p-3 text-right">{formatRupiah(data.total_omzet)}</th>
                <th className="p-3 text-right">{formatRupiah(data.total_laba)}</th>
              </tr></tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
