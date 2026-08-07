const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const prodPolicies = await client.query(`
    SELECT * FROM pg_policies WHERE tablename = 'products';
  `);
  console.log('Products Policies:', JSON.stringify(prodPolicies.rows, null, 2));

  const lpPolicies = await client.query(`
    SELECT * FROM pg_policies WHERE tablename = 'logistics_partners';
  `);
  console.log('Logistics Partners Policies:', JSON.stringify(lpPolicies.rows, null, 2));

  await client.end();
}
run();
