'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { db } from '@/lib/db'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'

export default function NewCustomerPage() {
  const [name, setName] = useState('')
  const [threshold, setThreshold] = useState('10000000')
  const [discountsLM, setDiscountsLM] = useState('')
  const [discountsBR, setDiscountsBR] = useState('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.push('/login') })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return alert('Nama pelanggan wajib diisi')
    setSaving(true)

    const { data: cust, error } = await db.createCustomer({
      name: name.trim(),
      bonus_threshold: parseFloat(threshold) || 10000000,
    })

    if (error) { alert('Error: ' + JSON.stringify(error)); setSaving(false); return }

    // Save discount steps
    const steps: any[] = []
    discountsLM.split(',').filter(Boolean).forEach((pct, i) => {
      steps.push({ customer_id: cust.id, product_type: 'LM', step_order: i, discount_pct: parseFloat(pct) })
    })
    discountsBR.split(',').filter(Boolean).forEach((pct, i) => {
      steps.push({ customer_id: cust.id, product_type: 'BR', step_order: i, discount_pct: parseFloat(pct) })
    })
    if (steps.length > 0) await db.createDiscountSteps(steps)

    router.push('/customers')
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/customers" className="p-2 rounded-lg hover:bg-white/5"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-extrabold">Tambah Pelanggan Baru</h1>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 max-w-lg">
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1" style={{color:'var(--text-dim)'}}>Nama Pelanggan *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Misal: Toko ABC"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1" style={{color:'var(--text-dim)'}}>Batas Bonus (Rp)</label>
          <input type="number" value={threshold} onChange={e => setThreshold(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          <p className="text-xs mt-1" style={{color:'var(--text-dim)'}}>Tiap belanja segini, pelanggan dapet 1 bonus gratis</p>
        </div>

        <h3 className="font-bold mb-2">Potongan Harga (Diskon)</h3>
        <p className="text-xs mb-3" style={{color:'var(--text-dim)'}}>Pisah pakai koma. Contoh: 20,20,10 = potong 20%, potong 20%, potong 10%</p>
        <div className="flex gap-3">
          <div className="flex-1 mb-4">
            <label className="block text-sm font-semibold mb-1"><span className="badge" style={{background:'rgba(93,173,226,0.15)',color:'#5dade2'}}>LM</span> Diskon LM (%)</label>
            <input type="text" value={discountsLM} onChange={e => setDiscountsLM(e.target.value)} placeholder="20,20,10"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
          <div className="flex-1 mb-4">
            <label className="block text-sm font-semibold mb-1"><span className="badge" style={{background:'rgba(245,176,65,0.15)',color:'#f5b041'}}>BR</span> Diskon BR (%)</label>
            <input type="text" value={discountsBR} onChange={e => setDiscountsBR(e.target.value)} placeholder="15,10"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn btn-primary">
            <Save size={18} /> {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
          <Link href="/customers" className="btn" style={{background:'var(--card2)',color:'var(--text)',border:'1px solid var(--border)'}}>
            <X size={18} /> Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
