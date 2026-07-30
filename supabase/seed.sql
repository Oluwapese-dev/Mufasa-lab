-- Seed some basic roles
INSERT INTO public.roles (id, name, description) VALUES
(uuid_generate_v4(), 'Super Admin', 'Full access to all modules'),
(uuid_generate_v4(), 'Warehouse Manager', 'Manages local inventory and stock movements'),
(uuid_generate_v4(), 'Call Center Agent', 'Handles leads, CRM follow-ups, and orders'),
(uuid_generate_v4(), 'Logistics Coordinator', 'Assigns orders to logistics partners')
ON CONFLICT (name) DO NOTHING;

-- Seed dummy regions
INSERT INTO public.regions (id, name, country) VALUES
(uuid_generate_v4(), 'Lagos', 'Nigeria'),
(uuid_generate_v4(), 'Abuja', 'Nigeria')
ON CONFLICT DO NOTHING;

-- Seed dummy products
INSERT INTO public.products (id, name, description, base_price, sku) VALUES
(uuid_generate_v4(), 'Mufasa Hoodie', 'Premium cotton hoodie', 25000.00, 'MF-HD-001'),
(uuid_generate_v4(), 'Mufasa Cap', 'Classic baseball cap', 5000.00, 'MF-CP-001')
ON CONFLICT (sku) DO NOTHING;
