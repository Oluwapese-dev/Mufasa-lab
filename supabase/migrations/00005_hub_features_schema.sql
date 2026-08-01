-- 00005_hub_features_schema.sql

-- 1. Create hub_remittances table
CREATE TABLE IF NOT EXISTS hub_remittances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hub_id UUID REFERENCES logistics_partners(id) ON DELETE CASCADE,
  amount DECIMAL(12,2) NOT NULL,
  bank_reference TEXT NOT NULL,
  notes TEXT,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create stock_transfer_requests table
CREATE TABLE IF NOT EXISTS stock_transfer_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hub_id UUID REFERENCES logistics_partners(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  status TEXT DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Extend orders table for POD, NDR, and COD collection
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS pod_notes TEXT,
ADD COLUMN IF NOT EXISTS pod_image_url TEXT,
ADD COLUMN IF NOT EXISTS ndr_reason TEXT,
ADD COLUMN IF NOT EXISTS cod_collected BOOLEAN DEFAULT false;

-- 4. Enable RLS and add policies
ALTER TABLE hub_remittances ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_remittances" ON hub_remittances;
CREATE POLICY "auth_read_remittances" ON hub_remittances FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_remittances" ON hub_remittances;
CREATE POLICY "auth_insert_remittances" ON hub_remittances FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_remittances" ON hub_remittances;
CREATE POLICY "auth_update_remittances" ON hub_remittances FOR UPDATE TO authenticated USING (true);

ALTER TABLE stock_transfer_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_transfers" ON stock_transfer_requests;
CREATE POLICY "auth_read_transfers" ON stock_transfer_requests FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_transfers" ON stock_transfer_requests;
CREATE POLICY "auth_insert_transfers" ON stock_transfer_requests FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_transfers" ON stock_transfer_requests;
CREATE POLICY "auth_update_transfers" ON stock_transfer_requests FOR UPDATE TO authenticated USING (true);

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
