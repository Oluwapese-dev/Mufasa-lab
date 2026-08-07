const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();

  console.log('--- LOGISTICS PARTNERS ---');
  const partners = await client.query('SELECT * FROM logistics_partners');
  console.log(JSON.stringify(partners.rows, null, 2));

  console.log('--- PRODUCTS ---');
  const products = await client.query('SELECT id, name, sku, stock_quantity, sale_price FROM products');
  console.log(JSON.stringify(products.rows, null, 2));

  console.log('--- PARTNER INVENTORY ---');
  const partnerInv = await client.query(`
    SELECT pi.*, p.name as product_name, lp.company_name as partner_name 
    FROM partner_inventory pi
    LEFT JOIN products p ON pi.product_id = p.id
    LEFT JOIN logistics_partners lp ON pi.logistics_partner_id = lp.id
  `);
  console.log(JSON.stringify(partnerInv.rows, null, 2));

  console.log('--- INVENTORY MOVEMENTS ---');
  const movements = await client.query('SELECT * FROM inventory_movements ORDER BY created_at DESC LIMIT 10');
  console.log(JSON.stringify(movements.rows, null, 2));

  console.log('--- STOCK REQUESTS ---');
  const stockReq = await client.query('SELECT * FROM stock_requests');
  console.log(JSON.stringify(stockReq.rows, null, 2));

  console.log('--- STOCK TRANSFER REQUESTS ---');
  const stockTrans = await client.query('SELECT * FROM stock_transfer_requests');
  console.log(JSON.stringify(stockTrans.rows, null, 2));

  await client.end();
}
run();
