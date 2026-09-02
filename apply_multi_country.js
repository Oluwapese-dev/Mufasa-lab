const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const client = new Client({
  host: 'db.fokhaasnhgourfrqgxbh.supabase.co',
  port: 5432,
  user: 'postgres',
  password: 'Iammufasa100',
  database: 'postgres',
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to Supabase DB');
    
    const sqlPath = path.join(__dirname, 'supabase', 'migrations', '00018_multi_country_support.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    await client.query(sql);
    console.log('Migration applied successfully!');
  } catch (err) {
    console.error('Error applying migration:', err);
  } finally {
    await client.end();
  }
}

run();
