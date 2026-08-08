const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const pubs = await client.query(`
    SELECT tablename FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
  `);
  console.log('Realtime tables:', pubs.rows.map(r => r.tablename));

  await client.end();
}
run();
