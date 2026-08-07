const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  const partnerInv = await client.query(`
    SELECT pi.id, pi.logistics_partner_id, pi.product_id, pi.stock_quantity, p.name as product_name, lp.company_name as partner_name 
    FROM partner_inventory pi
    LEFT JOIN products p ON pi.product_id = p.id
    LEFT JOIN logistics_partners lp ON pi.logistics_partner_id = lp.id
  `);
  console.log('PARTNER INVENTORY ROWS (' + partnerInv.rows.length + '):');
  console.table(partnerInv.rows);
  await client.end();
}
run();
