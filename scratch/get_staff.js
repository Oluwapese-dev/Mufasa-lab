const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    const res = await client.query('SELECT email, role, full_name FROM staff_profiles LIMIT 10;');
    console.log("STAFF PROFILES:");
    console.log(res.rows);
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
