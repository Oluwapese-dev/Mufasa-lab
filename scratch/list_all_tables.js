const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log("--- TABLES ---");
    res.rows.forEach(r => console.log(r.table_name));
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
