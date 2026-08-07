const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const res = await client.query(`
    SELECT pi.id, pi.logistics_partner_id, pi.product_id, pi.stock_quantity, p.name as product_name, lp.company_name
    FROM partner_inventory pi
    LEFT JOIN products p ON p.id = pi.product_id
    LEFT JOIN logistics_partners lp ON lp.id = pi.logistics_partner_id
  `);
  console.log('Partner inventory with joins:');
  console.log(res.rows);

  // Check foreign keys on partner_inventory
  const fks = await client.query(`
    SELECT
      tc.table_schema, 
      tc.constraint_name, 
      tc.table_name, 
      kcu.column_name, 
      ccu.table_schema AS foreign_table_schema,
      ccu.table_name AS foreign_table_name,
      ccu.column_name AS foreign_column_name 
    FROM information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
    WHERE tc.table_name = 'partner_inventory' AND constraint_type = 'FOREIGN KEY';
  `);
  console.log('Partner inventory Foreign Keys:');
  console.log(fks.rows);

  await client.end();
}

run().catch(e => console.error('Error:', e));
