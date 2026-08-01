-- 00008_overdue_deliveries.sql

-- 1. Create platform_settings table if not exists
CREATE TABLE IF NOT EXISTS platform_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for platform_settings
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select for settings" ON platform_settings
  FOR SELECT USING (true);

CREATE POLICY "Allow all actions for authenticated admins on settings" ON platform_settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Seed default value for overdue delivery threshold (24 hours)
INSERT INTO platform_settings (key, value)
VALUES ('overdue_delivery_threshold_hours', '24')
ON CONFLICT (key) DO NOTHING;

-- 2. Create trigger to automatically update updated_at on orders table
CREATE OR REPLACE FUNCTION update_orders_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS trigger_update_orders_updated_at ON orders;

CREATE TRIGGER trigger_update_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_orders_updated_at_column();

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
