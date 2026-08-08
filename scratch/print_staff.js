const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const users = await client.query(`
    SELECT 
      sp.id,
      sp.email,
      sp.full_name,
      sp.role,
      sp.logistics_partner_id,
      lp.company_name as partner_company
    FROM staff_profiles sp
    LEFT JOIN logistics_partners lp ON sp.logistics_partner_id = lp.id;
  `);
  console.log('--- ALL STAFF PROFILES ---');
  console.table(users.rows);

  await client.end();
}
run();
