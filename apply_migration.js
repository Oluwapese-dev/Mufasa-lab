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
    
    // The migration SQL for 00013
    const sql = `
-- Migration: Add assigned_call_rep_id to abandoned_carts

-- 1. Add the column to the abandoned_carts table
ALTER TABLE abandoned_carts 
ADD COLUMN IF NOT EXISTS assigned_call_rep_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. Create an index for faster queries on assigned carts
CREATE INDEX IF NOT EXISTS idx_abandoned_carts_assigned_rep 
ON abandoned_carts(assigned_call_rep_id);

-- 3. Insert into migration history (optional, to keep Supabase happy, though raw SQL works)
-- INSERT INTO supabase_migrations.schema_migrations(version, name) VALUES ('00013', 'abandoned_carts_assignment') ON CONFLICT DO NOTHING;
    `;
    
    await client.query(sql);
    console.log('Migration applied successfully!');
  } catch (err) {
    console.error('Error applying migration:', err);
  } finally {
    await client.end();
  }
}

run();
