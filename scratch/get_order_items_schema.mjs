const url = 'https://fokhaasnhgourfrqgxbh.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTM3MDEzNCwiZXhwIjoyMTAwOTQ2MTM0fQ.VhheKFCHRcWMPxYVfGrHPPWkOo0vz_opAsjxABeDX0Q';

async function run() {
  const res = await fetch(`${url}/rest/v1/order_items?limit=1`, {
    headers: {
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`
    }
  });
  const data = await res.json();
  console.log("Order items sample:", data);
}
run();
