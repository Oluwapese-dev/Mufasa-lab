const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const rls = await client.query(`
    SELECT 
      schemaname,
      tablename,
      rowsecurity
    FROM pg_tables
    WHERE schemaname = 'public';
  `);
  console.log('--- TABLES RLS STATUS ---');
  console.table(rls.rows);

  const policies = await client.query(`
    SELECT 
      schemaname,
      tablename,
      policyname,
      permissive,
      roles,
      cmd,
      qual,
      with_check
    FROM pg_policies
    WHERE schemaname = 'public';
  `);
  console.log('--- POLICIES ---');
  console.log(JSON.stringify(policies.rows, null, 2));

  await client.end();
}
run();
