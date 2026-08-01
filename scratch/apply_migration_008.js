const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function run() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";

  console.log("Connecting to Postgres at transaction pooler...");
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("Connected successfully!");

    const migrationFile = 'supabase/migrations/00008_overdue_deliveries.sql';
    const filePath = path.join(__dirname, '..', migrationFile);

    if (fs.existsSync(filePath)) {
      console.log(`Running migration: ${migrationFile}...`);
      const sql = fs.readFileSync(filePath, 'utf8');
      await client.query(sql);
      console.log(`Successfully applied ${migrationFile}!`);
    } else {
      console.error(`Migration file not found at ${filePath}`);
    }
  } catch (err) {
    console.error("Migration execution error:", err.message);
  } finally {
    await client.end();
  }
}

run();
