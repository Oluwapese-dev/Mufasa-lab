-- 00003_missing_schema.sql

-- 1. Create logistics_partners
CREATE TABLE IF NOT EXISTS logistics_partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  region TEXT NOT NULL,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  covered_locations TEXT[],
  status TEXT DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create staff_profiles
CREATE TABLE IF NOT EXISTS staff_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'CALL_CENTER_AGENT',
  hub_id UUID REFERENCES logistics_partners(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Update orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS assigned_hub_id uuid REFERENCES logistics_partners(id);

CREATE INDEX IF NOT EXISTS idx_orders_assigned_hub_id ON orders(assigned_hub_id);

ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS driver_id uuid REFERENCES public.staff_profiles(id);

-- 4. Reload PostgREST schema cache so Supabase JS client can see the new tables immediately
NOTIFY pgrst, 'reload schema';
