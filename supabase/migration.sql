-- Jalankan SQL ini di Supabase SQL Editor untuk bikin ulang tabel
-- Abis itu login bisa pake "Daftar" di halaman login

CREATE TABLE IF NOT EXISTS customers (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  bonus_threshold DECIMAL(15,2) NOT NULL DEFAULT 10000000,
  deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS discount_steps (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  product_type TEXT NOT NULL CHECK(product_type IN ('LM','BR')),
  step_order INT NOT NULL,
  discount_pct DECIMAL(5,2) NOT NULL CHECK(discount_pct >= 0 AND discount_pct <= 100)
);

CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  product_type TEXT NOT NULL CHECK(product_type IN ('LM','BR')),
  harga_modal DECIMAL(15,2) NOT NULL CHECK(harga_modal >= 0),
  harga_base DECIMAL(15,2) NOT NULL CHECK(harga_base >= 0),
  deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
  id BIGSERIAL PRIMARY KEY,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  nomor_bon TEXT NOT NULL,
  customer_id BIGINT NOT NULL REFERENCES customers(id),
  ongkir DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK(ongkir >= 0),
  deskripsi TEXT DEFAULT '',
  is_bonus BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'Piutang' CHECK(status IN ('Piutang','Lunas')),
  payment_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(nomor_bon)
);

CREATE TABLE IF NOT EXISTS transaction_lines (
  id BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id),
  quantity INT NOT NULL CHECK(quantity >= 1),
  discounted_unit_price DECIMAL(15,2) NOT NULL,
  line_omzet DECIMAL(15,2) NOT NULL DEFAULT 0,
  laba_hl DECIMAL(15,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bonus_granted (
  id BIGSERIAL PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id),
  transaction_id BIGINT NOT NULL REFERENCES transactions(id),
  amount_consumed DECIMAL(15,2) NOT NULL
);
