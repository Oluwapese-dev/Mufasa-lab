const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  console.log('Adding/Updating RLS policies for partner_inventory, stock_requests, stock_transfer_requests...');
  
  await client.query(`
    -- partner_inventory policies
    DROP POLICY IF EXISTS "Allow all operations for partner_inventory" ON partner_inventory;
    DROP POLICY IF EXISTS "Public partner_inventory viewable" ON partner_inventory;
    CREATE POLICY "Public partner_inventory viewable" ON partner_inventory FOR SELECT TO public USING (true);
    CREATE POLICY "Allow all operations for partner_inventory" ON partner_inventory FOR ALL TO authenticated USING (true) WITH CHECK (true);

    -- stock_transfer_requests policies
    DROP POLICY IF EXISTS "Public stock_transfer_requests viewable" ON stock_transfer_requests;
    DROP POLICY IF EXISTS "Allow all for stock_transfer_requests" ON stock_transfer_requests;
    CREATE POLICY "Public stock_transfer_requests viewable" ON stock_transfer_requests FOR SELECT TO public USING (true);
    CREATE POLICY "Allow all for stock_transfer_requests" ON stock_transfer_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);

    -- stock_requests policies
    DROP POLICY IF EXISTS "Public stock_requests viewable" ON stock_requests;
    DROP POLICY IF EXISTS "Allow all for stock_requests" ON stock_requests;
    CREATE POLICY "Public stock_requests viewable" ON stock_requests FOR SELECT TO public USING (true);
    CREATE POLICY "Allow all for stock_requests" ON stock_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);
  `);

  console.log('Policies updated successfully!');

  await client.end();
}
run();
