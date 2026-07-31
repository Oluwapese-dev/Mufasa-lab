-- Add role and hub_id to staff_profiles
ALTER TABLE IF EXISTS staff_profiles 
ADD COLUMN IF NOT EXISTS hub_id uuid REFERENCES logistics_partners(id);

-- Note: role already exists in staff_profiles as an ENUM or text. 
-- We just need to ensure 'HUB_MANAGER' is a valid role value.

-- Add assigned_hub_id to orders
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS assigned_hub_id uuid REFERENCES logistics_partners(id);

-- Create an index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_assigned_hub_id ON orders(assigned_hub_id);
