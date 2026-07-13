# HL App — Aplikasi Penjualan & Piutang

**HL App** adalah aplikasi web untuk usaha HL yang membantu mencatat penjualan, mengelola piutang, dan melihat laporan keuangan dengan mudah. Dibuat khusus untuk pengguna Indonesia yang tidak terlalu paham teknologi — tampilan simpel, Bahasa Indonesia sehari-hari, teks besar, dan kontras tinggi.

## Fitur

- **Dashboard** — lihat pendapatan, untung, piutang, dan yang sudah dibayar sekilas
- **Manajemen Pelanggan** — tambah, edit, cari, dan hapus pelanggan
- **Manajemen Barang** — tambah barang dengan tipe (LM / BR), harga modal, dan harga jual
- **Transaksi & Piutang** — catat penjualan, atur diskon bertahap per pelanggan, dan tandai status lunas/piutang
- **Sistem Bonus** — batas bonus otomatis tiap pelanggan, bonus terpakai tercatat otomatis
- **Laporan Penjualan** — lihat rekap per pelanggan, per jenis barang, atau keseluruhan
- **Login & Auth** — pakai Supabase Authentication

## Teknologi

- [Next.js 16](https://nextjs.org/) — React framework
- [TypeScript](https://www.typescriptlang.org/) — type safety
- [Tailwind CSS 4](https://tailwindcss.com/) — styling
- [Supabase](https://supabase.com/) — database (PostgreSQL) + authentication
- [Lucide React](https://lucide.dev/) — icon

## Cara Mulai

### 1. Clone & Install

```bash
git clone https://github.com/NAMA_USER_GITHUB/hl-app-next.git
cd hl-app-next
npm install
```

### 2. Setup Supabase

1. Daftar gratis di [supabase.com](https://supabase.com)
2. Buat project baru (free tier)
3. Buka **SQL Editor**, jalankan:
   - `supabase/migration.sql` — bikin tabel
   - `supabase/rls_policies.sql` — atur akses
4. Buka **Project Settings > API**, copy **Project URL** dan **anon key**

### 3. Konfigurasi Environment

Buat file `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Jalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Struktur Folder

```
hl-app-next/
├── src/
│   ├── app/           # Halaman (App Router)
│   │   ├── login/     #   Halaman login
│   │   ├── customers/ #   CRUD pelanggan
│   │   ├── products/  #   CRUD barang
│   │   ├── transactions/ # Transaksi & piutang
│   │   ├── recap/     #   Laporan penjualan
│   │   └── auth/      #   Callback OAuth
│   ├── components/    # Komponen (Navbar, StatsCard)
│   └── lib/           # Utility (supabase client, db helper)
├── supabase/          # SQL migration & RLS policies
└── public/            # Aset statis
```

## Catatan Penting

- Aplikasi ini **tidak menggunakan email verification** — cocok untuk penggunaan internal tim
- Login demo: `admin@hl.app` / `admin123`
- Tampilan dioptimalkan untuk **pengguna lansia/non-teknis**: font 18px+, tombol besar, Bahasa Indonesia sehari-hari

## Lisensi

Hak cipta © HL / VibeDev — untuk penggunaan internal.
