const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    const sqlPath = path.join(__dirname, '../supabase/migrations/00004_abandoned_carts.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Applying migration 00004_abandoned_carts.sql...');
    await client.query(sql);
    console.log('Migration applied successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await client.end();
  }
}

main();
