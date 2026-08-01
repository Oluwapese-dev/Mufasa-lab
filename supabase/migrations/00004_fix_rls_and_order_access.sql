-- 00004_fix_rls_and_order_access.sql

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_orders" ON orders;
CREATE POLICY "auth_read_orders" ON orders FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_update_orders" ON orders;
CREATE POLICY "auth_update_orders" ON orders FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_orders" ON orders;
CREATE POLICY "auth_insert_orders" ON orders FOR INSERT TO authenticated WITH CHECK (true);

-- ORDER_ITEMS
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_order_items" ON order_items;
CREATE POLICY "auth_read_order_items" ON order_items FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_order_items" ON order_items;
CREATE POLICY "auth_insert_order_items" ON order_items FOR INSERT TO authenticated WITH CHECK (true);

-- CUSTOMERS
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_customers" ON customers;
CREATE POLICY "auth_read_customers" ON customers FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_customers" ON customers;
CREATE POLICY "auth_insert_customers" ON customers FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_customers" ON customers;
CREATE POLICY "auth_update_customers" ON customers FOR UPDATE TO authenticated USING (true);

-- LOGISTICS_PARTNERS
ALTER TABLE logistics_partners ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_logistics_partners" ON logistics_partners;
CREATE POLICY "auth_read_logistics_partners" ON logistics_partners FOR SELECT TO authenticated USING (true);

-- STAFF_PROFILES
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_staff_profiles" ON staff_profiles;
CREATE POLICY "auth_read_staff_profiles" ON staff_profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_staff_profiles" ON staff_profiles;
CREATE POLICY "auth_insert_staff_profiles" ON staff_profiles FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_staff_profiles" ON staff_profiles;
CREATE POLICY "auth_update_staff_profiles" ON staff_profiles FOR UPDATE TO authenticated USING (true);

NOTIFY pgrst, 'reload schema';
