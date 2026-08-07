const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  console.log('Connected to DB');

  const orders = await client.query('SELECT id, status, total_amount, delivery_fee, created_at, assigned_partner_id, assigned_call_rep_id FROM orders ORDER BY created_at DESC LIMIT 20');
  console.log('Recent Orders:', JSON.stringify(orders.rows, null, 2));

  const countByStatus = await client.query('SELECT status, COUNT(*), SUM(total_amount) as sum_total, SUM(delivery_fee) as sum_fee FROM orders GROUP BY status');
  console.log('Orders By Status:', JSON.stringify(countByStatus.rows, null, 2));

  const partnerInv = await client.query('SELECT * FROM partner_inventory');
  console.log('Partner Inventory:', JSON.stringify(partnerInv.rows, null, 2));

  const partners = await client.query('SELECT * FROM logistics_partners');
  console.log('Logistics Partners:', JSON.stringify(partners.rows, null, 2));

  const staff = await client.query('SELECT * FROM staff_profiles');
  console.log('Staff Profiles:', JSON.stringify(staff.rows, null, 2));

  await client.end();
}

run().catch(e => console.error('Error:', e));
