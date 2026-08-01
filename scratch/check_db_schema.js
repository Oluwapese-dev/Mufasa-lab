const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    console.log("--- CUSTOMERS COLUMNS ---");
    const resCustomers = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'customers'
    `);
    resCustomers.rows.forEach(r => console.log(`${r.column_name}: ${r.data_type}`));

    console.log("\n--- ORDERS COLUMNS ---");
    const resOrders = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'orders'
    `);
    resOrders.rows.forEach(r => console.log(`${r.column_name}: ${r.data_type}`));

  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
