-- 00020_multi_country_part3.sql
-- Add country to remaining call center and marketing tables

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'leads') THEN
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'abandoned_carts') THEN
        ALTER TABLE abandoned_carts ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'leads') THEN ALTER TABLE leads ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'abandoned_carts') THEN ALTER TABLE abandoned_carts ENABLE ROW LEVEL SECURITY; END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'leads') THEN
        DROP POLICY IF EXISTS "Country isolation for leads" ON leads;
        CREATE POLICY "Country isolation for leads" ON leads FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'abandoned_carts') THEN
        DROP POLICY IF EXISTS "Country isolation for abandoned_carts" ON abandoned_carts;
        CREATE POLICY "Country isolation for abandoned_carts" ON abandoned_carts FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;
END $$;
