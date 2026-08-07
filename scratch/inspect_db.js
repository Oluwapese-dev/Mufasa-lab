const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  console.log('Connected to DB');

  const users = await client.query('SELECT id, email, raw_user_meta_data FROM auth.users');
  console.log('Auth users:');
  console.log(JSON.stringify(users.rows, null, 2));

  const rls = await client.query(`
    SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
    FROM pg_policies 
    WHERE tablename IN ('partner_inventory', 'orders', 'products', 'logistics_partners', 'staff_profiles')
  `);
  console.log('RLS Policies:');
  console.log(JSON.stringify(rls.rows, null, 2));

  const tables = await client.query(`
    SELECT tablename, rowsecurity 
    FROM pg_tables 
    WHERE schemaname = 'public'
  `);
  console.log('Table RLS status:');
  console.log(JSON.stringify(tables.rows, null, 2));

  await client.end();
}

run().catch(e => console.error('Error:', e));
