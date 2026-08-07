const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  const reps = await client.query('SELECT * FROM call_reps');
  console.log('Call Reps:', JSON.stringify(reps.rows, null, 2));
  await client.end();
}
run();
