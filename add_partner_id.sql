ALTER TABLE staff_profiles ADD COLUMN IF NOT EXISTS logistics_partner_id UUID REFERENCES logistics_partners(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS assigned_partner_id UUID REFERENCES logistics_partners(id);
