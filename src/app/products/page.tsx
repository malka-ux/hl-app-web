'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { db } from '@/lib/db'
import { supabase } from '@/lib/supabase'
import { formatRupiah } from '@/lib/utils'
import Link from 'next/link'
import { Package, Plus, Pencil, Trash2, Search } from 'lucide-react'

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/login'); return }
      loadProducts()
    })
  }, [])

  async function loadProducts() {
    const { data } = await db.getProducts()
    setProducts(data || [])
    setLoading(false)
  }

  async function handleDelete(id: number) {
    if (!confirm('Yakin mau hapus barang ini?')) return
    await db.softDeleteProduct(id)
    loadProducts()
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="text-center py-20" style={{color:'var(--text-dim)'}}>Memuat...</div>

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><Package size={24} /> Barang</h1>
        <Link href="/products/new" className="btn btn-primary"><Plus size={18} /> Tambah</Link>
      </div>

      <div className="relative mb-4 search-field">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{color:'var(--text-dim)'}} />
        <input type="text" placeholder="Cari barang..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl text-sm outline-none" style={{background:'var(--card)', border:'1px solid var(--border)', color:'var(--text)'}} />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 card"><Package size={48} className="mx-auto mb-3" style={{color:'var(--text-dim)'}} />
          <p style={{color:'var(--text-dim)'}}>Belum ada barang.</p>
          <Link href="/products/new" className="btn btn-primary mt-4"><Plus size={18} /> Tambah Barang</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr style={{background:'var(--card2)'}}>
              <th className="p-3 text-left font-semibold uppercase tracking-wider" style={{color:'var(--text-dim)'}}>Nama</th>
              <th className="p-3 text-left font-semibold uppercase tracking-wider" style={{color:'var(--text-dim)'}}>Jenis</th>
              <th className="p-3 text-right font-semibold uppercase tracking-wider hidden sm:table-cell" style={{color:'var(--text-dim)'}}>Harga Modal</th>
              <th className="p-3 text-right font-semibold uppercase tracking-wider hidden sm:table-cell" style={{color:'var(--text-dim)'}}>Harga Jual</th>
              <th className="p-3 text-right font-semibold uppercase tracking-wider" style={{color:'var(--text-dim)'}}>Aksi</th>
            </tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-t" style={{borderColor:'var(--border)'}}>
                  <td className="p-3 font-semibold">{p.name}</td>
                  <td className="p-3"><span className="badge" style={{background:p.product_type==='LM'?'rgba(93,173,226,0.15)':'rgba(245,176,65,0.15)',color:p.product_type==='LM'?'#5dade2':'#f5b041'}}>{p.product_type}</span></td>
                  <td className="p-3 text-right hidden sm:table-cell">{formatRupiah(Number(p.harga_modal))}</td>
                  <td className="p-3 text-right hidden sm:table-cell">{formatRupiah(Number(p.harga_base))}</td>
                  <td className="p-3 text-right"><button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-white/5"><Trash2 size={16} style={{color:'var(--merah)'}} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
