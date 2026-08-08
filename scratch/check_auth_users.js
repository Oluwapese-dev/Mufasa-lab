const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const authUsers = await client.query(`SELECT id, email, created_at FROM auth.users;`);
  console.log('--- AUTH USERS ---');
  console.table(authUsers.rows);

  await client.end();
}
run();
