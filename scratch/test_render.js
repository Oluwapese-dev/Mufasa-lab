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
    
    const orders = res.rows;
    console.log(`Fetched ${orders.length} orders.`);
    
    const totalRevenue = orders.reduce((acc, order) => acc + (Number(order.total_amount) || 0), 0);
    const totalOrders = orders.length;
    
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const chartData = months.map(month => ({ name: month, total: 0 }));
    
    orders.forEach((order) => {
      if (!order.created_at) {
        console.warn("Order has null created_at:", order);
        return;
      }
      const date = new Date(order.created_at);
      const monthIndex = date.getMonth();
      if (isNaN(monthIndex)) {
        console.error("Invalid date for order:", order);
        return;
      }
      
      if (order.status !== 'CANCELLED' && order.status !== 'RETURNED') {
        const val = Number(order.total_amount) || 0;
        if (!chartData[monthIndex]) {
          console.error("No chart data for index:", monthIndex);
        } else {
          chartData[monthIndex].total += val;
        }
      }
    });
    
    console.log("Chart data processed successfully!");
  } catch (err) {
    console.error("Render crash error:", err);
  } finally {
    await client.end();
  }
}

main();
