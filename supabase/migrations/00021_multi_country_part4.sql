-- 00021_multi_country_part4.sql
-- Add country to ad_campaigns

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ad_campaigns') THEN
        ALTER TABLE ad_campaigns ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ad_campaigns') THEN 
        ALTER TABLE ad_campaigns ENABLE ROW LEVEL SECURITY; 
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ad_campaigns') THEN
        DROP POLICY IF EXISTS "Country isolation for ad_campaigns" ON ad_campaigns;
        CREATE POLICY "Country isolation for ad_campaigns" ON ad_campaigns FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;
END $$;
