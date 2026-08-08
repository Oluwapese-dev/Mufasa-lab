const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const tablesToAdd = [
    'partner_inventory',
    'products',
    'logistics_partners',
    'stock_requests',
    'stock_transfer_requests',
    'inventory_movements',
    'partner_remittances',
    'partner_wallet_transactions',
    'staff_profiles'
  ];

  for (const table of tablesToAdd) {
    try {
      await client.query(`ALTER PUBLICATION supabase_realtime ADD TABLE ${table};`);
      console.log(`Added ${table} to supabase_realtime`);
    } catch (e) {
      console.log(`Table ${table} might already be in publication or error:`, e.message);
    }
  }

  const pubs = await client.query(`
    SELECT tablename FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
  `);
  console.log('Updated Realtime tables:', pubs.rows.map(r => r.tablename));

  await client.end();
}
run();
