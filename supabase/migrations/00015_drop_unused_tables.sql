-- 00015_drop_unused_tables.sql

-- Drop legacy columns that rely on profiles table
ALTER TABLE IF EXISTS orders DROP COLUMN IF EXISTS assigned_driver_id;
ALTER TABLE IF EXISTS leads DROP COLUMN IF EXISTS assigned_to;

-- Drop completely unused tables
DROP TABLE IF EXISTS customer_segments CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS regions CASCADE;
DROP TABLE IF EXISTS partner_warehouses CASCADE;
DROP TABLE IF EXISTS product_images CASCADE;
DROP TABLE IF EXISTS order_status_history CASCADE;
DROP TABLE IF EXISTS deliveries CASCADE;
DROP TABLE IF EXISTS interactions CASCADE;
DROP TABLE IF EXISTS follow_up_tasks CASCADE;
DROP TABLE IF EXISTS entity_tags CASCADE;
DROP TABLE IF EXISTS tags CASCADE;

-- Drop the unused legacy profiles table
DROP TABLE IF EXISTS profiles CASCADE;
