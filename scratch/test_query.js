const { Client } = require('pg');

async function main() {
  const connectionString = "postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres";
  const client = new Client({ connectionString });
  await client.connect();
  
  try {
    const res = await client.query(`
      SELECT o.total_amount, o.created_at, o.status, c.first_name, c.last_name, c.email
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      ORDER BY o.created_at DESC;
    `);
    console.log("ORDERS:");
    console.log(res.rows.slice(0, 5));
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
