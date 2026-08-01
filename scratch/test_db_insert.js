const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    console.log("Attempting test customer insert...");
    const customerInsert = await client.query(`
      INSERT INTO customers (first_name, last_name, email, phone, whatsapp, address, state)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, ["TestFirstName", "TestLastName", "test@test.com", "08012345678", "08012345678", "123 Test Street", "Lagos"]);
    
    const customer = customerInsert.rows[0];
    console.log("Customer insert succeeded! Customer ID:", customer.id);

    console.log("Attempting test order insert...");
    const orderInsert = await client.query(`
      INSERT INTO orders (customer_id, status, total_amount, discount, shipping_address)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [customer.id, 'NEW', 15000, 1500, "123 Test Street, Lagos"]);
    
    const order = orderInsert.rows[0];
    console.log("Order insert succeeded! Order ID:", order.id);

    console.log("Attempting test order item insert...");
    await client.query(`
      INSERT INTO order_items (order_id, product_name, quantity, price)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [order.id, "Test Product", 1, 15000]);
    console.log("Order Item insert succeeded!");

    // Clean up
    console.log("Cleaning up test data...");
    await client.query("DELETE FROM order_items WHERE order_id = $1", [order.id]);
    await client.query("DELETE FROM orders WHERE id = $1", [order.id]);
    await client.query("DELETE FROM customers WHERE id = $1", [customer.id]);
    console.log("Cleanup complete!");

  } catch (err) {
    console.error("DATABASE INSERT FAILED WITH ERROR:");
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
