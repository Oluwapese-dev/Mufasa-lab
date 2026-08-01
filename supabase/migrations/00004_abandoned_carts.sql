CREATE TABLE abandoned_carts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cart_session_id TEXT UNIQUE NOT NULL,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    phone TEXT,
    whatsapp TEXT,
    address TEXT,
    state TEXT,
    quantity INTEGER DEFAULT 1,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    custom_price NUMERIC(12, 2),
    total_amount NUMERIC(12, 2),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    recovered BOOLEAN DEFAULT FALSE
);

-- RLS Policies
ALTER TABLE abandoned_carts ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view abandoned carts
CREATE POLICY "Allow authenticated to view abandoned carts"
ON abandoned_carts FOR SELECT
TO authenticated
USING (true);

-- Allow authenticated users to update abandoned carts
CREATE POLICY "Allow authenticated to update abandoned carts"
ON abandoned_carts FOR UPDATE
TO authenticated
USING (true);

-- Allow authenticated users to delete abandoned carts
CREATE POLICY "Allow authenticated to delete abandoned carts"
ON abandoned_carts FOR DELETE
TO authenticated
USING (true);

-- Allow anonymous users to insert and update via service role or API
-- (Actual inserts/updates from the form will go through the Next.js API using the service_role key, so we don't strictly need public anon policies here, but it's good practice to secure it)
