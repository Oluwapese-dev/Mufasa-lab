const { Client } = require('pg');

async function run() {
  const password = "Iammufasa100";
  const ref = "fokhaasnhgourfrqgxbh";

  const connectionStrings = [
    'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
  ];

  let client = null;
  for (const connStr of connectionStrings) {
    try {
      client = new Client({
        connectionString: connStr,
        ssl: { rejectUnauthorized: false }
      });
      await client.connect();
      console.log("Connected successfully!");
      break;
    } catch (err) {
      if (client) await client.end().catch(() => {});
      client = null;
    }
  }

  if (!client) {
    console.error("Could not connect to database.");
    process.exit(1);
  }

  try {
    const sql = `
      ALTER TABLE public.orders DROP COLUMN IF EXISTS remittance_batch_id;
      ALTER TABLE public.orders DROP COLUMN IF EXISTS remittance_status;
      
      ALTER TABLE public.orders ADD COLUMN remittance_batch_id UUID REFERENCES public.remittance_batches(id) ON DELETE SET NULL;
      ALTER TABLE public.orders ADD COLUMN remittance_status TEXT DEFAULT 'UNREMITTED';
      
      COMMENT ON COLUMN public.orders.remittance_status IS 'Tracks the remittance state: UNREMITTED, PENDING, or REMITTED';
      COMMENT ON COLUMN public.orders.remittance_batch_id IS 'The ID of the remittance batch this order is locked into';
    `;

    await client.query(sql);
    console.log("Added remittance fields to orders table successfully!");
  } catch (err) {
    console.error("Migration execution error:", err.message);
  } finally {
    await client.end();
  }
}

run();
