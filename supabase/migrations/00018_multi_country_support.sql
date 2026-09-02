-- Migration: Add Multi-Country Support

-- 1. Add country to data tables
ALTER TABLE products ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
ALTER TABLE inventory_locations ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';

-- check if call_reps exists and add country
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_reps') THEN
        ALTER TABLE call_reps ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Nigeria';
    END IF;
END $$;

-- 2. Add countries array to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS countries TEXT[] DEFAULT '{"Nigeria"}';

-- 3. Create helper function for RLS
CREATE OR REPLACE FUNCTION public.get_user_countries()
RETURNS text[] AS $$
DECLARE
    user_countries text[];
BEGIN
    SELECT countries INTO user_countries FROM public.profiles WHERE id = auth.uid();
    RETURN user_countries;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Enable RLS on tables (in case they aren't already)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_locations ENABLE ROW LEVEL SECURITY;

-- 5. Drop existing policies (this is risky if there are complex ones, but usually they are generic)
-- We will just add new policies for country isolation.

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean AS $$
DECLARE
    user_role text;
BEGIN
    SELECT role::text INTO user_role FROM public.profiles WHERE id = auth.uid();
    RETURN user_role = 'super_admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;


-- For Customers
DROP POLICY IF EXISTS "Country isolation for customers" ON customers;
CREATE POLICY "Country isolation for customers" 
ON customers 
FOR ALL 
USING (
    public.is_super_admin() OR country = ANY(public.get_user_countries())
);

-- For Orders
DROP POLICY IF EXISTS "Country isolation for orders" ON orders;
CREATE POLICY "Country isolation for orders" 
ON orders 
FOR ALL 
USING (
    public.is_super_admin() OR country = ANY(public.get_user_countries())
);

-- For Products
DROP POLICY IF EXISTS "Country isolation for products" ON products;
CREATE POLICY "Country isolation for products" 
ON products 
FOR ALL 
USING (
    public.is_super_admin() OR country = ANY(public.get_user_countries())
);

-- For Inventory Locations
DROP POLICY IF EXISTS "Country isolation for inventory_locations" ON inventory_locations;
CREATE POLICY "Country isolation for inventory_locations" 
ON inventory_locations 
FOR ALL 
USING (
    public.is_super_admin() OR country = ANY(public.get_user_countries())
);

-- For Call Reps
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'call_reps') THEN
        DROP POLICY IF EXISTS "Country isolation for call_reps" ON call_reps;
        CREATE POLICY "Country isolation for call_reps" 
        ON call_reps 
        FOR ALL 
        USING (
            public.is_super_admin() OR country = ANY(public.get_user_countries())
        );
    END IF;
END $$;
