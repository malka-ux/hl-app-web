'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { db } from '@/lib/db'
import { calcCascadingDiscount } from '@/lib/utils'
import { ArrowLeft, Save, X, Plus, Lightbulb, Gift } from 'lucide-react'
import Link from 'next/link'

export default function NewTransactionPage() {
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0])
  const [nomorBon, setNomorBon] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [ongkir, setOngkir] = useState('0')
  const [deskripsi, setDeskripsi] = useState('')
  const [isBonus, setIsBonus] = useState(false)
  const [customers, setCustomers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [lines, setLines] = useState([{ product_id: '', qty: '1' }])
  const [prices, setPrices] = useState<Record<number, number>>({})
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.push('/login') })
    loadData()
  }, [])

  async function loadData() {
    const [cRes, pRes] = await Promise.all([
      db.getCustomers(),
      db.getProducts(),
    ])
    setCustomers(cRes.data || [])
    setProducts(pRes.data || [])
  }

  async function loadPrice(custId: number, prodId: number) {
    const p = products.find(p => p.id === prodId)
    if (!p) return
    const { data: steps } = await db.getDiscountSteps(custId)
    const discPrices = (steps || []).map(s => Number(s.discount_pct))
    return calcCascadingDiscount(Number(p.harga_base), discPrices)
  }

  async function updatePrices(custId: string, lineIdx?: number) {
    if (!custId) return
    const cid = parseInt(custId)
    const newPrices: Record<number, number> = {}
    const idxs = lineIdx !== undefined ? [lineIdx] : lines.map((_, i) => i)
    for (const idx of idxs) {
      const pid = parseInt(lines[idx].product_id)
      if (pid) {
        newPrices[pid] = await loadPrice(cid, pid) || 0
      }
    }
    setPrices(prev => ({ ...prev, ...newPrices }))
  }

  const handleCustChange = (val: string) => {
    setCustomerId(val)
    if (val) updatePrices(val)
  }

  const handleLineChange = (idx: number, field: string, val: string) => {
    const next = [...lines]
    next[idx] = { ...next[idx], [field]: val }
    setLines(next)
    if (field === 'product_id' && customerId && val) {
      const pid = parseInt(val)
      loadPrice(parseInt(customerId), pid).then(price => {
        if (price !== undefined) setPrices(prev => ({ ...prev, [pid]: price }))
      })
    }
  }

  const addLine = () => setLines([...lines, { product_id: '', qty: '1' }])
  const removeLine = (idx: number) => { if (lines.length > 1) setLines(lines.filter((_, i) => i !== idx)) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nomorBon.trim()) return alert('Nomor Bon wajib diisi')
    if (!customerId) return alert('Pilih pelanggan')
    if (!lines.some(l => l.product_id)) return alert('Minimal 1 barang')

    setSaving(true)
    const cid = parseInt(customerId)

    const { data: txn, error } = await db.createTransaction({
      tanggal, nomor_bon: nomorBon.trim(), customer_id: cid,
      ongkir: parseFloat(ongkir) || 0, deskripsi, is_bonus: isBonus,
    })

    if (error) { alert('Error: ' + error.message); setSaving(false); return }

    for (const line of lines) {
      if (!line.product_id) continue
      const pid = parseInt(line.product_id)
      const p = products.find(x => x.id === pid)
      const qty = parseInt(line.qty) || 1
      const price = await loadPrice(cid, pid) || 0
      const omzet = price * qty
      const laba = isBonus ? 0 : (price - Number(p.harga_modal)) * qty

      await db.createLine({
        transaction_id: txn.id, product_id: pid, quantity: qty,
        discounted_unit_price: price, line_omzet: isBonus ? 0 : omzet,
        laba_hl: laba,
      })
    }

    router.push('/transactions')
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/transactions" className="p-2 rounded-lg hover:bg-white/5"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-extrabold">Transaksi Baru</h1>
      </div>

      <div className="p-4 rounded-xl mb-6 flex items-start gap-3" style={{background:'rgba(74,140,255,0.08)',border:'1px solid rgba(74,140,255,0.2)'}}>
        <Lightbulb size={20} style={{color:'var(--biru)'}} />
        <p className="text-sm" style={{color:'var(--biru)'}}><strong style={{color:'var(--text)'}}>Cara:</strong> Pilih pelanggan, tambah barang, harga diskon otomatis terhitung.</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-5 md:p-8 max-w-4xl">
        {/* Baris 1: Tanggal & No Bon */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>Tanggal</label>
            <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} required
              className="w-full px-4 py-3.5 rounded-xl outline-none" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
          <div className="flex-1">
            <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>No. Bon *</label>
            <input type="text" value={nomorBon} onChange={e => setNomorBon(e.target.value)} required placeholder="B-001"
              className="w-full px-4 py-3.5 rounded-xl outline-none" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
        </div>
        {/* Baris 2: Pelanggan & Ongkir */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>Pelanggan *</label>
            <select value={customerId} onChange={e => handleCustChange(e.target.value)} required
              className="w-full px-4 py-3.5 rounded-xl outline-none" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}}>
              <option value="">— Pilih —</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>Ongkir (Rp)</label>
            <input type="number" value={ongkir} onChange={e => setOngkir(e.target.value)} min="0"
              className="w-full px-4 py-3.5 rounded-xl outline-none" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
        </div>
        {/* Catatan */}
        <div className="mb-4">
          <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>Catatan</label>
          <input type="text" value={deskripsi} onChange={e => setDeskripsi(e.target.value)} placeholder="Opsional"
            className="w-full px-4 py-3.5 rounded-xl outline-none" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
        </div>
        {/* Bonus checkbox */}
        <label className="flex items-center gap-2 mb-5 sm:mb-6 cursor-pointer select-none py-3 px-4 rounded-xl" style={{background:'rgba(74,140,255,0.06)', border:'1px solid rgba(74,140,255,0.15)'}}>
          <input type="checkbox" checked={isBonus} onChange={e => setIsBonus(e.target.checked)} className="w-5 h-5 rounded" />
          <Gift size={18} style={{color:'var(--biru)'}} />
          <span className="text-sm sm:text-base">Ini transaksi <strong>BONUS</strong> (barang gratis)</span>
        </label>

        {/* Barang */}
        <h3 className="font-bold mb-4 text-base sm:text-lg">Barang</h3>
        {lines.map((line, idx) => (
          <div key={idx} className="mb-3 p-3 sm:p-4 rounded-xl" style={{background:'var(--card2)'}}>
            <div className="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-3">
              <div className="flex-1">
                {idx === 0 && <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>Barang</label>}
                <select value={line.product_id} onChange={e => handleLineChange(idx, 'product_id', e.target.value)}
                  className="w-full px-3 py-3.5 rounded-xl outline-none" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}}>
                  <option value="">— Pilih —</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.product_type})</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-20 sm:w-[90px] shrink-0">
                  {idx === 0 && <label className="block text-xs sm:text-sm font-semibold mb-1.5" style={{color:'var(--text-dim)'}}>Jml</label>}
                  <input type="number" value={line.qty} onChange={e => handleLineChange(idx, 'qty', e.target.value)} min="1"
                    className="w-full px-3 py-3.5 rounded-xl outline-none text-center" style={{fontSize:'16px',background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
                </div>
                <div className="font-bold py-3.5 whitespace-nowrap min-w-[100px] sm:min-w-[130px] text-right" style={{color:'var(--biru)'}}>
                  {line.product_id && prices[parseInt(line.product_id)]
                    ? `Rp ${((prices[parseInt(line.product_id)] || 0) * parseInt(line.qty || '0')).toLocaleString('id-ID')}`
                    : <span style={{color:'var(--text-dim)'}}>—</span>}
                </div>
                <button type="button" onClick={() => removeLine(idx)} className="p-3 rounded-lg hover:bg-white/5 shrink-0" style={{color:'var(--merah)'}}><X size={20} /></button>
              </div>
            </div>
          </div>
        ))}
        {/* Tambah Barang */}
        <button type="button" onClick={addLine} className="btn mb-6" style={{background:'var(--card2)',color:'var(--biru)',border:'2px dashed var(--border)'}}>
          <Plus size={18} /> Tambah Barang
        </button>

        {/* Tombol Aksi */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
          <button type="submit" disabled={saving} className="btn btn-success" style={{opacity: saving ? 0.7 : 1}}>
            <Save size={20} /> {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
          <Link href="/transactions" className="btn" style={{background:'var(--card2)',color:'var(--text)',border:'1px solid var(--border)'}}>
            <X size={20} /> Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
