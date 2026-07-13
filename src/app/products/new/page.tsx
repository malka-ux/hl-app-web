'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { db } from '@/lib/db'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'

export default function NewProductPage() {
  const [name, setName] = useState('')
  const [type, setType] = useState('LM')
  const [modal, setModal] = useState('0')
  const [base, setBase] = useState('0')
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.push('/login') })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return alert('Nama barang wajib diisi')
    setSaving(true)
    const { error } = await db.createProduct({
      name: name.trim(), product_type: type,
      harga_modal: parseFloat(modal) || 0,
      harga_base: parseFloat(base) || 0,
    })
    if (error) { alert('Error: ' + error.message); setSaving(false); return }
    router.push('/products')
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/products" className="p-2 rounded-lg hover:bg-white/5"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-extrabold">Tambah Barang Baru</h1>
      </div>
      <form onSubmit={handleSubmit} className="card p-6 max-w-lg">
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1" style={{color:'var(--text-dim)'}}>Nama Barang *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Misal: Kemeja LM"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1" style={{color:'var(--text-dim)'}}>Jenis</label>
          <select value={type} onChange={e => setType(e.target.value)}
            className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}}>
            <option value="LM">LM</option>
            <option value="BR">BR</option>
          </select>
        </div>
        <div className="flex gap-3">
          <div className="flex-1 mb-4">
            <label className="block text-sm font-semibold mb-1" style={{color:'var(--text-dim)'}}>Harga Modal (Rp)</label>
            <input type="number" value={modal} onChange={e => setModal(e.target.value)} min="0"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
          <div className="flex-1 mb-4">
            <label className="block text-sm font-semibold mb-1" style={{color:'var(--text-dim)'}}>Harga Jual (Rp)</label>
            <input type="number" value={base} onChange={e => setBase(e.target.value)} min="0"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--bg)', border:'2px solid var(--border)', color:'var(--text)'}} />
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn btn-primary" style={{opacity: saving ? 0.7 : 1}}>
            <Save size={18} /> {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
          <Link href="/products" className="btn" style={{background:'var(--card2)',color:'var(--text)',border:'1px solid var(--border)'}}>
            <X size={18} /> Batal
          </Link>
        </div>
      </form>
    </div>
  )
}
