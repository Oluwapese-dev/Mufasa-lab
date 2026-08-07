const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres';

const client = new Client({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function runSQL() {
  try {
    await client.connect();
    console.log("Connected to database successfully!");

    const sqlPath = path.join(__dirname, 'partner_hub_updates.sql');
    const sqlQuery = fs.readFileSync(sqlPath, 'utf8');

    const res = await client.query(sqlQuery);
    console.log(`Query executed successfully.`);

    await client.query(`NOTIFY pgrst, 'reload schema';`);
    console.log(`Schema cache reloaded.`);

  } catch (err) {
    console.error("Database connection/query error:", err);
  } finally {
    await client.end();
  }
}

runSQL();
