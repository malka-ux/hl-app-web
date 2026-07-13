'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { db } from '@/lib/db'
import { supabase } from '@/lib/supabase'
import { formatRupiah } from '@/lib/utils'
import Link from 'next/link'
import { Users, Plus, UserIcon, Pencil, Trash2, Search } from 'lucide-react'

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/login'); return }
      loadCustomers()
    })
  }, [])

  async function loadCustomers() {
    const { data } = await db.getCustomers()
    setCustomers(data || [])
    setLoading(false)
  }

  async function handleDelete(id: number) {
    if (!confirm('Yakin mau hapus pelanggan ini? Data transaksinya tetap aman.')) return
    await db.softDeleteCustomer(id)
    loadCustomers()
  }

  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Memuat...</div>

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><Users size={24} /> Pelanggan</h1>
        <Link href="/customers/new" className="btn btn-primary text-xs sm:text-sm"><Plus size={18} /> Tambah</Link>
      </div>

      <div className="relative mb-4 search-field">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{color:'var(--text-dim)'}} />
        <input
          type="text" placeholder="Cari pelanggan..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl text-sm outline-none"
          style={{background:'var(--card)', border:'1px solid var(--border)', color:'var(--text)'}}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 card">
          <Users size={48} className="mx-auto mb-3" style={{color:'var(--text-dim)'}} />
          <p style={{color:'var(--text-dim)'}}>Belum ada pelanggan.</p>
          <Link href="/customers/new" className="btn btn-primary mt-4"><Plus size={18} /> Tambah Pelanggan</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{background:'var(--card2)'}}>
                <th className="p-3 text-left font-semibold uppercase tracking-wider" style={{color:'var(--text-dim)'}}>Nama</th>
                <th className="p-3 text-left font-semibold uppercase tracking-wider hidden sm:table-cell" style={{color:'var(--text-dim)'}}>Batas Bonus</th>
                <th className="p-3 text-right font-semibold uppercase tracking-wider" style={{color:'var(--text-dim)'}}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-t" style={{borderColor:'var(--border)'}}>
                  <td className="p-3">
                    <Link href={`/customers/${c.id}`} className="font-semibold hover:underline">{c.name}</Link>
                  </td>
                  <td className="p-3 hidden sm:table-cell">{formatRupiah(Number(c.bonus_threshold))}</td>
                  <td className="p-3 text-right">
                    <div className="flex gap-2 justify-end">
                      <Link href={`/customers/${c.id}`} className="p-2 rounded-lg transition-all hover:bg-white/5"><UserIcon size={16} style={{color:'var(--text-dim)'}} /></Link>
                      <button onClick={() => handleDelete(c.id)} className="p-2 rounded-lg transition-all hover:bg-white/5"><Trash2 size={16} style={{color:'var(--merah)'}} /></button>
                    </div>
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
