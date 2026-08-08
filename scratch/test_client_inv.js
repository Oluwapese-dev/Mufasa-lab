const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://fokhaasnhgourfrqgxbh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNzAxMzQsImV4cCI6MjEwMDk0NjEzNH0.AweXlNsJHy_eE_g0hVfY2ni-osC02ic_EHSvqNx7F8U'
);

async function test() {
  const { data: invData, error: invErr } = await supabase
    .from('partner_inventory')
    .select(`
      id,
      product_id,
      logistics_partner_id,
      stock_quantity,
      products (
        id,
        name,
        sku,
        stock_quantity,
        sale_price,
        category,
        image_url,
        is_active
      ),
      logistics_partners (
        id,
        company_name,
        region
      )
    `);

  console.log('invErr:', invErr);
  console.log('invData count:', invData?.length);
  console.log('sample item:', JSON.stringify(invData?.[0], null, 2));

  const { data: allProds } = await supabase.from('products').select('*').eq('is_active', true);
  console.log('Active products count:', allProds?.length);

  const { data: allPartners } = await supabase.from('logistics_partners').select('*');
  console.log('Partners count:', allPartners?.length);
}
test();
