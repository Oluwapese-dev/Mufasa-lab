const { Client } = require('pg');

const client = new Client({
  host: 'db.fokhaasnhgourfrqgxbh.supabase.co',
  port: 5432,
  user: 'postgres',
  password: 'Iammufasa100',
  database: 'postgres',
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to Supabase DB');
    
    const sql = `
CREATE TABLE IF NOT EXISTS public.riders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    partner_id UUID REFERENCES public.logistics_partners(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT,
    status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.riders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.riders FOR ALL USING (auth.role() = 'authenticated');
    `;
    
    await client.query(sql);
    console.log('Riders table created successfully!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
