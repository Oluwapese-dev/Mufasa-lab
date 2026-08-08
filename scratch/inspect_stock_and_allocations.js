const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function inspect() {
  await client.connect();

  // 1. List all public tables
  const tablesRes = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
  `);
  console.log('--- ALL TABLES ---');
  console.log(tablesRes.rows.map(r => r.table_name).join(', '));

  // 2. Check partner_inventory table structure and rows
  console.log('\n--- PARTNER INVENTORY COLUMNS ---');
  const piCols = await client.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'partner_inventory';
  `);
  console.log(piCols.rows);

  console.log('\n--- PARTNER INVENTORY ROWS ---');
  const piRows = await client.query(`
    SELECT pi.*, p.name as product_name, lp.company_name as partner_name 
    FROM partner_inventory pi
    LEFT JOIN products p ON pi.product_id = p.id
    LEFT JOIN logistics_partners lp ON pi.logistics_partner_id = lp.id;
  `);
  console.log(JSON.stringify(piRows.rows, null, 2));

  // 3. Check any other tables with "allocat", "stock", "transfer", "shipment", "inventory", "dispatch" in name
  const stockTables = tablesRes.rows
    .map(r => r.table_name)
    .filter(t => /stock|allocat|transfer|ship|dispatch|inventory|order|movement|batch/i.test(t));
  console.log('\n--- RELEVANT STOCK/ALLOCATION TABLES ---');
  console.log(stockTables);

  for (const t of stockTables) {
    if (t === 'partner_inventory') continue;
    try {
      const countRes = await client.query(`SELECT count(*) FROM "${t}"`);
      const cols = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = '${t}';
      `);
      console.log(`\n=== Table: ${t} (Count: ${countRes.rows[0].count}) ===`);
      console.log('Columns:', cols.rows.map(c => `${c.column_name} (${c.data_type})`).join(', '));

      const sample = await client.query(`SELECT * FROM "${t}" LIMIT 5`);
      console.log('Sample rows:', JSON.stringify(sample.rows, null, 2));
    } catch (e) {
      console.log(`Error reading table ${t}:`, e.message);
    }
  }

  await client.end();
}

inspect().catch(console.error);
