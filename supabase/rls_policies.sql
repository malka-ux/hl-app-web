-- RLS Policies untuk HL App
-- Jalanin di Supabase Dashboard > SQL Editor

-- 1. Aktifin RLS di semua tabel (udah aktif dari migrasi sebelumnya)
-- 2. Buat policy biar authenticated users bisa akses semua data

-- CUSTOMERS
DROP POLICY IF EXISTS "Users can select customers" ON customers;
CREATE POLICY "Users can select customers" ON customers
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can insert customers" ON customers;
CREATE POLICY "Users can insert customers" ON customers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update customers" ON customers;
CREATE POLICY "Users can update customers" ON customers
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete customers" ON customers;
CREATE POLICY "Users can delete customers" ON customers
  FOR DELETE USING (auth.role() = 'authenticated');

-- PRODUCTS
DROP POLICY IF EXISTS "Users can select products" ON products;
CREATE POLICY "Users can select products" ON products
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can insert products" ON products;
CREATE POLICY "Users can insert products" ON products
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update products" ON products;
CREATE POLICY "Users can update products" ON products
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete products" ON products;
CREATE POLICY "Users can delete products" ON products
  FOR DELETE USING (auth.role() = 'authenticated');

-- TRANSACTIONS
DROP POLICY IF EXISTS "Users can select transactions" ON transactions;
CREATE POLICY "Users can select transactions" ON transactions
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can insert transactions" ON transactions;
CREATE POLICY "Users can insert transactions" ON transactions
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update transactions" ON transactions;
CREATE POLICY "Users can update transactions" ON transactions
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete transactions" ON transactions;
CREATE POLICY "Users can delete transactions" ON transactions
  FOR DELETE USING (auth.role() = 'authenticated');

-- TRANSACTION_LINES
DROP POLICY IF EXISTS "Users can select transaction_lines" ON transaction_lines;
CREATE POLICY "Users can select transaction_lines" ON transaction_lines
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can insert transaction_lines" ON transaction_lines;
CREATE POLICY "Users can insert transaction_lines" ON transaction_lines
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update transaction_lines" ON transaction_lines;
CREATE POLICY "Users can update transaction_lines" ON transaction_lines
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete transaction_lines" ON transaction_lines;
CREATE POLICY "Users can delete transaction_lines" ON transaction_lines
  FOR DELETE USING (auth.role() = 'authenticated');

-- DISCOUNT_STEPS
DROP POLICY IF EXISTS "Users can select discount_steps" ON discount_steps;
CREATE POLICY "Users can select discount_steps" ON discount_steps
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can insert discount_steps" ON discount_steps;
CREATE POLICY "Users can insert discount_steps" ON discount_steps
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update discount_steps" ON discount_steps;
CREATE POLICY "Users can update discount_steps" ON discount_steps
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete discount_steps" ON discount_steps;
CREATE POLICY "Users can delete discount_steps" ON discount_steps
  FOR DELETE USING (auth.role() = 'authenticated');

-- BONUS_GRANTED
DROP POLICY IF EXISTS "Users can select bonus_granted" ON bonus_granted;
CREATE POLICY "Users can select bonus_granted" ON bonus_granted
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can insert bonus_granted" ON bonus_granted;
CREATE POLICY "Users can insert bonus_granted" ON bonus_granted
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update bonus_granted" ON bonus_granted;
CREATE POLICY "Users can update bonus_granted" ON bonus_granted
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can delete bonus_granted" ON bonus_granted;
CREATE POLICY "Users can delete bonus_granted" ON bonus_granted
  FOR DELETE USING (auth.role() = 'authenticated');
