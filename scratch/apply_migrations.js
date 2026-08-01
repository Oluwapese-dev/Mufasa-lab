const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function run() {
  const password = "Iammufasa100";
  const ref = "fokhaasnhgourfrqgxbh";

  const connectionStrings = [
    \postgres://postgres:\@db.\.supabase.co:5432/postgres\,
    \postgres://postgres.\:\@aws-0-eu-central-1.pooler.supabase.com:6543/postgres\,
    \postgres://postgres:\@aws-0-eu-central-1.pooler.supabase.com:5432/postgres\
  ];

  let client = null;
  for (const connStr of connectionStrings) {
    try {
      console.log("Connecting to Postgres...");
      client = new Client({
        connectionString: connStr,
        ssl: { rejectUnauthorized: false }
      });
      await client.connect();
      console.log("Connected successfully!");
      break;
    } catch (err) {
      console.warn("Connection attempt failed:", err.message);
      if (client) await client.end().catch(() => {});
      client = null;
    }
  }

  if (!client) {
    console.error("Could not connect to database.");
    process.exit(1);
  }

  try {
    const migrationFiles = [
      'supabase/migrations/00005_hub_features_schema.sql',
      'supabase/migrations/00006_advanced_ndr_driver_schema.sql',
      'supabase/migrations/00007_crm_features_schema.sql'
    ];

    for (const file of migrationFiles) {
      const filePath = path.join(__dirname, '..', file);
      if (fs.existsSync(filePath)) {
        console.log(\Running migration: \...\);
        const sql = fs.readFileSync(filePath, 'utf8');
        await client.query(sql);
        console.log(\Successfully applied \!\);
      }
    }

    console.log("\nALL DATABASE MIGRATIONS APPLIED SUCCESSFULLY!");
  } catch (err) {
    console.error("Migration execution error:", err.message);
  } finally {
    await client.end();
  }
}

run();
