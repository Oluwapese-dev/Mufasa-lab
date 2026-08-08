const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  console.log('=== PARTNERS ===');
  const partners = await client.query('SELECT id, company_name, region, status FROM logistics_partners');
  console.log(partners.rows);

  console.log('\n=== PRODUCTS ===');
  const prods = await client.query('SELECT id, name, sku, stock_quantity, category FROM products');
  console.log(prods.rows);

  console.log('\n=== PARTNER INVENTORY ===');
  const pi = await client.query(`
    SELECT pi.*, p.name as product_name, lp.company_name as partner_name 
    FROM partner_inventory pi
    JOIN products p ON pi.product_id = p.id
    JOIN logistics_partners lp ON pi.logistics_partner_id = lp.id
  `);
  console.log(pi.rows);

  console.log('\n=== STOCK TRANSFER REQUESTS ===');
  const str = await client.query(`
    SELECT str.*, p.name as product_name, lp.company_name as hub_name
    FROM stock_transfer_requests str
    JOIN products p ON str.product_id = p.id
    JOIN logistics_partners lp ON str.hub_id = lp.id
  `);
  console.log(str.rows);

  console.log('\n=== INVENTORY MOVEMENTS ===');
  const im = await client.query(`
    SELECT * FROM inventory_movements ORDER BY created_at DESC LIMIT 20
  `);
  console.log(im.rows);

  await client.end();
}
run().catch(console.error);
