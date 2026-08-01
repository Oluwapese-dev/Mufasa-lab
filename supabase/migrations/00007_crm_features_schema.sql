-- 00007_crm_features_schema.sql

-- 1. Create call_logs table
CREATE TABLE IF NOT EXISTS call_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  agent_id UUID REFERENCES staff_profiles(id) ON DELETE CASCADE,
  duration_seconds INTEGER DEFAULT 0,
  disposition TEXT NOT NULL,
  notes TEXT,
  recording_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create customer_segments table
CREATE TABLE IF NOT EXISTS customer_segments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  segment_name TEXT NOT NULL DEFAULT 'REPEAT',
  rfm_score INTEGER DEFAULT 0,
  total_spent DECIMAL(12,2) DEFAULT 0,
  order_count INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create ad_campaigns table
CREATE TABLE IF NOT EXISTS ad_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'FACEBOOK',
  ad_spend DECIMAL(12,2) DEFAULT 0,
  leads_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create agent_commissions table
CREATE TABLE IF NOT EXISTS agent_commissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id UUID REFERENCES staff_profiles(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and policies
ALTER TABLE call_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_call_logs" ON call_logs;
CREATE POLICY "auth_call_logs" ON call_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE customer_segments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_customer_segments" ON customer_segments;
CREATE POLICY "auth_customer_segments" ON customer_segments FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE ad_campaigns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_ad_campaigns" ON ad_campaigns;
CREATE POLICY "auth_ad_campaigns" ON ad_campaigns FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE agent_commissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_agent_commissions" ON agent_commissions;
CREATE POLICY "auth_agent_commissions" ON agent_commissions FOR ALL TO authenticated USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
