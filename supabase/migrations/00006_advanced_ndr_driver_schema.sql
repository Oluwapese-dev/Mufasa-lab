-- 00006_advanced_ndr_driver_schema.sql

-- 1. Add delivery OTP, NDR attempts, and rescheduling to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS delivery_otp TEXT,
ADD COLUMN IF NOT EXISTS ndr_attempts_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS ndr_code TEXT,
ADD COLUMN IF NOT EXISTS ndr_notes TEXT,
ADD COLUMN IF NOT EXISTS rescheduled_date DATE;

-- 2. Create ndr_logs table
CREATE TABLE IF NOT EXISTS ndr_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  hub_id UUID REFERENCES logistics_partners(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES staff_profiles(id) ON DELETE SET NULL,
  reason_code TEXT NOT NULL,
  notes TEXT,
  attempt_number INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable RLS on ndr_logs
ALTER TABLE ndr_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_ndr_logs" ON ndr_logs;
CREATE POLICY "auth_read_ndr_logs" ON ndr_logs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_ndr_logs" ON ndr_logs;
CREATE POLICY "auth_insert_ndr_logs" ON ndr_logs FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_ndr_logs" ON ndr_logs;
CREATE POLICY "auth_update_ndr_logs" ON ndr_logs FOR UPDATE TO authenticated USING (true);

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
