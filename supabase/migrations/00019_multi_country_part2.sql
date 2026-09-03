-- Migration: Add Multi-Country Support Part 2 (Grassroots Workflow)

-- 1. Add country to data tables (if they exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'hub_remittances') THEN
        ALTER TABLE hub_remittances ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'partner_inventory') THEN
        ALTER TABLE partner_inventory ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_movements') THEN
        ALTER TABLE inventory_movements ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ndr_logs') THEN
        ALTER TABLE ndr_logs ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'stock_transfer_requests') THEN
        ALTER TABLE stock_transfer_requests ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_logs') THEN
        ALTER TABLE call_logs ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
END $$;

-- 2. Enable RLS on tables (if they exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'hub_remittances') THEN ALTER TABLE hub_remittances ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'partner_inventory') THEN ALTER TABLE partner_inventory ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_movements') THEN ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ndr_logs') THEN ALTER TABLE ndr_logs ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'stock_transfer_requests') THEN ALTER TABLE stock_transfer_requests ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_logs') THEN ALTER TABLE call_logs ENABLE ROW LEVEL SECURITY; END IF;
END $$;

-- 3. Add Policies
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'hub_remittances') THEN
        DROP POLICY IF EXISTS "Country isolation for hub_remittances" ON hub_remittances;
        CREATE POLICY "Country isolation for hub_remittances" ON hub_remittances FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'partner_inventory') THEN
        DROP POLICY IF EXISTS "Country isolation for partner_inventory" ON partner_inventory;
        CREATE POLICY "Country isolation for partner_inventory" ON partner_inventory FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_movements') THEN
        DROP POLICY IF EXISTS "Country isolation for inventory_movements" ON inventory_movements;
        CREATE POLICY "Country isolation for inventory_movements" ON inventory_movements FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ndr_logs') THEN
        DROP POLICY IF EXISTS "Country isolation for ndr_logs" ON ndr_logs;
        CREATE POLICY "Country isolation for ndr_logs" ON ndr_logs FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'stock_transfer_requests') THEN
        DROP POLICY IF EXISTS "Country isolation for stock_transfer_requests" ON stock_transfer_requests;
        CREATE POLICY "Country isolation for stock_transfer_requests" ON stock_transfer_requests FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_logs') THEN
        DROP POLICY IF EXISTS "Country isolation for call_logs" ON call_logs;
        CREATE POLICY "Country isolation for call_logs" ON call_logs FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;
END $$;
