-- New tables and columns for Partner Hub Features

-- 1. partner_restock_requests
CREATE TABLE IF NOT EXISTS partner_restock_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  partner_id UUID REFERENCES logistics_partners(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  requested_quantity INTEGER NOT NULL CHECK (requested_quantity > 0),
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. partner_remittances
CREATE TABLE IF NOT EXISTS partner_remittances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  partner_id UUID REFERENCES logistics_partners(id) ON DELETE CASCADE,
  amount_remitted DECIMAL(12, 2) NOT NULL,
  delivery_charges_deducted DECIMAL(12, 2) NOT NULL DEFAULT 0,
  reference TEXT,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. riders
CREATE TABLE IF NOT EXISTS riders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  partner_id UUID REFERENCES logistics_partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Modify orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS rider_id UUID REFERENCES riders(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS delivery_fee DECIMAL(12, 2) DEFAULT 0;

-- 5. RLS Policies
-- Enable RLS
ALTER TABLE partner_restock_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_remittances ENABLE ROW LEVEL SECURITY;
ALTER TABLE riders ENABLE ROW LEVEL SECURITY;

-- Allow read/write for now to avoid permission issues during dev
CREATE POLICY "Enable all for partner_restock_requests" ON partner_restock_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for partner_remittances" ON partner_remittances FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for riders" ON riders FOR ALL USING (true) WITH CHECK (true);
