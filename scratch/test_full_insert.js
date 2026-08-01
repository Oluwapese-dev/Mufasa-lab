const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    console.log("Step 1: Customer insert...");
    const customerRes = await client.query(`
      INSERT INTO customers (first_name, last_name, email, phone, whatsapp, address, state)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `, ["TestFirst", "TestLast", null, "08012345678", "08012345678", "123 Test Street", "Lagos"]);
    const customerId = customerRes.rows[0].id;
    console.log("✓ Customer created:", customerId);

    console.log("Step 2: Order insert...");
    const orderRes = await client.query(`
      INSERT INTO orders (customer_id, status, total_amount, discount, shipping_address)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `, [customerId, 'NEW', 15000, 1500, "123 Test Street, Lagos"]);
    const orderId = orderRes.rows[0].id;
    console.log("✓ Order created:", orderId);

    const unitPrice = 15000;
    const quantity = 1;
    console.log("Step 3: Order_item insert with total_price...");
    await client.query(`
      INSERT INTO order_items (order_id, product_name, quantity, unit_price, total_price, price)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [orderId, "Test Product", quantity, unitPrice, unitPrice * quantity, unitPrice]);
    console.log("✓ Order item created successfully!");

    // Cleanup
    console.log("Cleaning up...");
    await client.query("DELETE FROM order_items WHERE order_id = $1", [orderId]);
    await client.query("DELETE FROM orders WHERE id = $1", [orderId]);
    await client.query("DELETE FROM customers WHERE id = $1", [customerId]);
    console.log("✓ Cleanup complete. All 3 inserts work correctly!");

  } catch (err) {
    console.error("FAILED:", err.message);
    console.error(err.detail || "");
  } finally {
    await client.end();
  }
}

main();
