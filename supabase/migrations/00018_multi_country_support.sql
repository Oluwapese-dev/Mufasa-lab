-- Migration: Add Multi-Country Support

-- 1. Add country to data tables (if they exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'products') THEN
        ALTER TABLE products ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'customers') THEN
        ALTER TABLE customers ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orders') THEN
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_locations') THEN
        ALTER TABLE inventory_locations ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'logistics_partners') THEN
        ALTER TABLE logistics_partners ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_reps') THEN
        ALTER TABLE call_reps ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
    
    -- 2. Add countries array to staff_profiles (or profiles if it exists)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'staff_profiles') THEN
        ALTER TABLE staff_profiles ADD COLUMN IF NOT EXISTS countries TEXT[] DEFAULT '{"Nigeria"}';
    ELSIF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'profiles') THEN
        ALTER TABLE profiles ADD COLUMN IF NOT EXISTS countries TEXT[] DEFAULT '{"Nigeria"}';
    END IF;
END $$;

-- 3. Create helper function for RLS
CREATE OR REPLACE FUNCTION public.get_user_countries()
RETURNS text[] AS $$
DECLARE
    user_countries text[];
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'staff_profiles') THEN
        SELECT countries INTO user_countries FROM public.staff_profiles WHERE id = auth.uid();
    ELSE
        SELECT countries INTO user_countries FROM public.profiles WHERE id = auth.uid();
    END IF;
    RETURN user_countries;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Enable RLS on tables (if they exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'products') THEN ALTER TABLE products ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'customers') THEN ALTER TABLE customers ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orders') THEN ALTER TABLE orders ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_locations') THEN ALTER TABLE inventory_locations ENABLE ROW LEVEL SECURITY; END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'logistics_partners') THEN ALTER TABLE logistics_partners ENABLE ROW LEVEL SECURITY; END IF;
END $$;

-- 5. Add Policies
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean AS $$
DECLARE
    user_role text;
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'staff_profiles') THEN
        SELECT role::text INTO user_role FROM public.staff_profiles WHERE id = auth.uid();
    ELSE
        SELECT role::text INTO user_role FROM public.profiles WHERE id = auth.uid();
    END IF;
    RETURN user_role = 'super_admin' OR user_role = 'SUPER_ADMIN';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'customers') THEN
        DROP POLICY IF EXISTS "Country isolation for customers" ON customers;
        CREATE POLICY "Country isolation for customers" ON customers FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orders') THEN
        DROP POLICY IF EXISTS "Country isolation for orders" ON orders;
        CREATE POLICY "Country isolation for orders" ON orders FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'products') THEN
        DROP POLICY IF EXISTS "Country isolation for products" ON products;
        CREATE POLICY "Country isolation for products" ON products FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'inventory_locations') THEN
        DROP POLICY IF EXISTS "Country isolation for inventory_locations" ON inventory_locations;
        CREATE POLICY "Country isolation for inventory_locations" ON inventory_locations FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'logistics_partners') THEN
        DROP POLICY IF EXISTS "Country isolation for logistics_partners" ON logistics_partners;
        CREATE POLICY "Country isolation for logistics_partners" ON logistics_partners FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;

    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_reps') THEN
        DROP POLICY IF EXISTS "Country isolation for call_reps" ON call_reps;
        CREATE POLICY "Country isolation for call_reps" ON call_reps FOR ALL USING (public.is_super_admin() OR country = ANY(public.get_user_countries()));
    END IF;
END $$;

