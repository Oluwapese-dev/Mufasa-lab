const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  const authUsers = await client.query('SELECT id, email FROM auth.users');
  console.log('auth.users:', JSON.stringify(authUsers.rows, null, 2));

  const staff = await client.query('SELECT id, email, role, logistics_partner_id FROM staff_profiles');
  console.log('staff_profiles:', JSON.stringify(staff.rows, null, 2));

  const partners = await client.query('SELECT id, company_name, auth_user_id FROM logistics_partners');
  console.log('logistics_partners:', JSON.stringify(partners.rows, null, 2));

  const orders = await client.query('SELECT id, order_number, status, total_amount, assigned_partner_id, assigned_call_rep_id, created_at FROM orders');
  console.log('orders:', JSON.stringify(orders.rows, null, 2));

  await client.end();
}
run();
