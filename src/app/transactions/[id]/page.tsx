'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { db } from '@/lib/db'
import { formatRupiah } from '@/lib/utils'
import Link from 'next/link'
import { FileText, ArrowLeft, Clock, Check, Gift, Truck, Box, Receipt, CheckCircle, X } from 'lucide-react'

export default function TransactionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [txn, setTxn] = useState<any>(null)
  const [lines, setLines] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [settling, setSettling] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.push('/login') })
    loadData()
  }, [])

  async function loadData() {
    const id = parseInt(params.id as string)
    const { data: t } = await db.getTransaction(id)
    if (!t) { router.push('/transactions'); return }
    setTxn(t)

    const { data: l } = await db.getLines(id)
    setLines(l || [])
    setLoading(false)
  }

  async function handleSettle() {
    setSettling(true)
    await db.updateTransaction(Number(params.id), { status: 'Lunas', payment_date: new Date().toISOString().split('T')[0] })
    setSettling(false)
    loadData()
  }

  if (loading) return <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Memuat...</div>
  if (!txn) return null

  const totalOmzet = lines.reduce((s: number, l: any) => s + Number(l.line_omzet), 0)
  const totalLaba = lines.reduce((s: number, l: any) => s + Number(l.laba_hl), 0)

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><Receipt size={24} /> {txn.nomor_bon}</h1>
        <Link href="/transactions" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border" style={{background:'var(--card2)',color:'var(--text)',borderColor:'var(--border)'}}>
          <ArrowLeft size={16} /> Kembali
        </Link>
      </div>

      <div className="card p-5 mb-6 max-w-md">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span style={{color:'var(--text-dim)'}}>Tanggal</span><span>{txn.tanggal}</span></div>
          <div className="flex justify-between"><span style={{color:'var(--text-dim)'}}>Pelanggan</span><span className="font-semibold">{txn.customers?.name}</span></div>
          <div className="flex justify-between">
            <span style={{color:'var(--text-dim)'}}>Status</span>
            <span>{txn.status === 'Lunas' ? <span className="badge badge-success"><Check size={12} /> Lunas</span> : <span className="badge badge-warning"><Clock size={12} /> Piutang</span>}</span>
          </div>
          {txn.is_bonus ? <div className="flex justify-between"><span style={{color:'var(--text-dim)'}}>Bonus</span><span><Gift size={16} className="inline" style={{color:'var(--kuning)'}} /> Ya</span></div> : null}
          {txn.deskripsi && <div className="flex justify-between"><span style={{color:'var(--text-dim)'}}>Catatan</span><span>{txn.deskripsi}</span></div>}
        </div>
      </div>

      <h2 className="text-lg font-bold mb-3 flex items-center gap-2"><Box size={20} /> Barang</h2>
      <div className="card overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead><tr style={{background:'var(--card2)'}}>
            <th className="p-3 text-left">Barang</th>
            <th className="p-3 text-left">Jenis</th>
            <th className="p-3 text-center">Qty</th>
            <th className="p-3 text-right">Harga</th>
            <th className="p-3 text-right">Pendapatan</th>
          </tr></thead>
          <tbody>
            {lines.map((l: any) => (
              <tr key={l.id} className="border-t" style={{borderColor:'var(--border)'}}>
                <td className="p-3 font-semibold">{l.products?.name}</td>
                <td className="p-3"><span className="badge" style={{background:l.products?.product_type==='LM'?'rgba(93,173,226,0.15)':'rgba(245,176,65,0.15)',color:l.products?.product_type==='LM'?'#5dade2':'#f5b041'}}>{l.products?.product_type}</span></td>
                <td className="p-3 text-center">{l.quantity}</td>
                <td className="p-3 text-right">{formatRupiah(Number(l.discounted_unit_price))}</td>
                <td className="p-3 text-right">{formatRupiah(Number(l.line_omzet))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{background:'var(--card2)'}}>
              <th colSpan={4} className="p-3 text-right">Total Pendapatan</th>
              <th className="p-3 text-right">{formatRupiah(totalOmzet)}</th>
            </tr>
            {Number(txn.ongkir) > 0 && <tr className="border-t" style={{borderColor:'var(--border)'}}>
              <td colSpan={4} className="p-3"><Truck size={14} className="inline mr-1" /> Ongkir</td>
              <td className="p-3 text-right">{formatRupiah(Number(txn.ongkir))}</td>
            </tr>}
            <tr style={{background:'var(--card2)'}}>
              <th colSpan={4} className="p-3 text-right font-bold">TOTAL</th>
              <th className="p-3 text-right font-bold text-lg" style={{color:'var(--biru)'}}>{formatRupiah(totalOmzet + Number(txn.ongkir))}</th>
            </tr>
          </tfoot>
        </table>
      </div>

      {txn.status === 'Piutang' && (
        <div className="card p-5" style={{borderLeft:'3px solid var(--hijau)'}}>
          <h3 className="font-bold mb-2 flex items-center gap-2"><CheckCircle size={20} style={{color:'var(--hijau)'}} /> Catat Sebagai Lunas</h3>
          <p className="text-sm mb-3" style={{color:'var(--text-dim)'}}>Kalo pelanggan sudah bayar, klik tombol di bawah.</p>
          <button onClick={handleSettle} disabled={settling} className="btn btn-success" style={{opacity: settling ? 0.7 : 1}}>
            <Check size={18} /> {settling ? 'Memproses...' : 'Set Lunas'}
          </button>
        </div>
      )}
    </div>
  )
}
