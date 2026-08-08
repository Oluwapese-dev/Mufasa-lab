const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  const prods = await client.query(`SELECT id, name, sku, stock_quantity, is_active FROM products;`);
  console.log('--- ALL PRODUCTS ---');
  console.table(prods.rows);

  const partners = await client.query(`SELECT id, company_name, region, status FROM logistics_partners;`);
  console.log('--- ALL PARTNERS ---');
  console.table(partners.rows);

  const inv = await client.query(`
    SELECT 
      pi.id,
      pi.product_id,
      p.name as product_name,
      pi.logistics_partner_id,
      lp.company_name as partner_name,
      pi.stock_quantity
    FROM partner_inventory pi
    LEFT JOIN products p ON pi.product_id = p.id
    LEFT JOIN logistics_partners lp ON pi.logistics_partner_id = lp.id;
  `);
  console.log('--- ALL PARTNER INVENTORY ---');
  console.table(inv.rows);

  await client.end();
}
run();
