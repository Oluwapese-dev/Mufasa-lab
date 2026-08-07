const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://fokhaasnhgourfrqgxbh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNzAxMzQsImV4cCI6MjEwMDk0NjEzNH0.AweXlNsJHy_eE_g0hVfY2ni-osC02ic_EHSvqNx7F8U'
);

async function run() {
  const { data, error } = await supabase
    .from('partner_inventory')
    .select('id, product_id, logistics_partner_id, stock_quantity, products(name), logistics_partners(company_name)');
  
  console.log('Error:', error);
  console.log('Data:', JSON.stringify(data, null, 2));
}
run();
