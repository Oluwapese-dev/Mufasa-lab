-- Add sales_count to partner_inventory
ALTER TABLE partner_inventory ADD COLUMN IF NOT EXISTS sales_count INTEGER DEFAULT 0;
