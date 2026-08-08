const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://fokhaasnhgourfrqgxbh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNzAxMzQsImV4cCI6MjEwMDk0NjEzNH0.AweXlNsJHy_eE_g0hVfY2ni-osC02ic_EHSvqNx7F8U'
);

async function testQuery() {
  const { data, error } = await supabase
    .from('partner_inventory')
    .select(`
      id,
      logistics_partner_id,
      product_id,
      stock_quantity,
      products (
        id,
        name,
        sku,
        category,
        sale_price,
        image_url,
        stock_quantity
      ),
      logistics_partners (
        id,
        company_name,
        region
      )
    `)
    .order('stock_quantity', { ascending: false });

  if (error) {
    console.error('Supabase query error:', error);
    return;
  }

  console.log('Fetched rows from Supabase client:', data.length);
  data.forEach((item) => {
    console.log(
      `Hub: ${item.logistics_partners?.company_name} | Product: ${item.products?.name} | Allocated: ${item.stock_quantity} units | HQ Stock: ${item.products?.stock_quantity}`
    );
  });
}

testQuery();
