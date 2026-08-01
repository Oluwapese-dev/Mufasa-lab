const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    const filePath = path.join(__dirname, '..', 'supabase', 'migrations', '00009_allow_public_lead_inserts.sql');
    const sql = fs.readFileSync(filePath, 'utf8');
    console.log("Applying RLS policy updates...");
    await client.query(sql);
    console.log("Successfully allowed public anonymous lead inserts!");
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
