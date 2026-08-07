const { Client } = require('pg');

const connectionString = 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres';

const client = new Client({ connectionString });

async function setTestDeliveryFee() {
  try {
    await client.connect();
    // Set a default delivery fee of 2500 for all orders that have 0 or null
    const res = await client.query(`
      UPDATE orders 
      SET delivery_fee = 2500 
      WHERE delivery_fee = 0 OR delivery_fee IS NULL;
    `);
    console.log(`Updated ${res.rowCount} orders with a test delivery fee.`);
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

setTestDeliveryFee();
