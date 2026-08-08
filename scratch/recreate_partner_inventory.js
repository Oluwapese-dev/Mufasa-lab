const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('Dropping table...');
    await client.query('DROP TABLE IF EXISTS partner_inventory CASCADE;');
    
    console.log('Creating table...');
    await client.query(`
      CREATE TABLE partner_inventory (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        logistics_partner_id UUID REFERENCES logistics_partners(id),
        product_id UUID REFERENCES products(id),
        stock_quantity INTEGER NOT NULL DEFAULT 0,
        status TEXT DEFAULT 'active',
        minimum_stock_level INTEGER DEFAULT 5,
        batch_number TEXT,
        last_restock_date TIMESTAMP WITH TIME ZONE,
        warehouse_location TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        CONSTRAINT partner_inventory_stock_check CHECK (stock_quantity >= 0)
      );
    `);
    
    console.log('Enabling RLS and adding policies...');
    await client.query('ALTER TABLE partner_inventory ENABLE ROW LEVEL SECURITY;');
    await client.query('CREATE POLICY "Public partner_inventory viewable" ON partner_inventory FOR SELECT TO public USING (true);');
    await client.query('CREATE POLICY "Allow all operations for partner_inventory" ON partner_inventory FOR ALL TO authenticated USING (true) WITH CHECK (true);');
    
    console.log('Adding realtime...');
    await client.query('ALTER TABLE partner_inventory REPLICA IDENTITY FULL;');
    
    // Add to supabase_realtime publication if it exists
    try {
        await client.query('ALTER PUBLICATION supabase_realtime ADD TABLE partner_inventory;');
    } catch (err) {
        if (err.message.includes('already')) {
            console.log('Table already in publication.');
        } else {
            console.warn('Could not add table to realtime publication:', err.message);
        }
    }
    
    await client.query('COMMIT');
    console.log('Migration completed successfully.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
  } finally {
    await client.end();
  }
}
run();
