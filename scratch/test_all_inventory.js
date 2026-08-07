const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  const res = await client.query(`
    SELECT pi.id, pi.product_id, pi.logistics_partner_id, pi.stock_quantity, p.name as product_name, lp.company_name as partner_name
    FROM partner_inventory pi
    LEFT JOIN products p ON p.id = pi.product_id
    LEFT JOIN logistics_partners lp ON lp.id = pi.logistics_partner_id
    ORDER BY lp.company_name ASC, p.name ASC
  `);
  console.log('All Partner Inventory:', res.rows);
  await client.end();
}

run().catch(e => console.error('Error:', e));
